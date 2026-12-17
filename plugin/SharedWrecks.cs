// Shared Wrecks: BepInEx 5 plugin for Out There: Omega Edition.
// Uploads your ship when you die, and makes other players' dead ships appear
// as derelicts (through the game's own "Cemetery" system) in your galaxy.
// Written in C# 5 so it builds with the csc.exe that ships with Windows.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using System.Text;
using Assets.Code.Model.SolarSystem;
using BepInEx;
using BepInEx.Configuration;
using BepInEx.Logging;
using HarmonyLib;
using UnityEngine;
using UnityEngine.Networking;

[BepInPlugin("outthere.sharedwrecks", "Shared Wrecks", "1.0.0")]
public class SharedWrecksPlugin : BaseUnityPlugin
{
    internal static SharedWrecksPlugin I;
    internal static ManualLogSource Log;

    ConfigEntry<string> cfgServer, cfgName, cfgPlayerId;
    ConfigEntry<float> cfgPoll;
    ConfigEntry<bool> cfgUpload, cfgShowOwn;

    // Newest unlooted remote wreck per star index.
    internal static readonly Dictionary<int, WreckDto> ByStar = new Dictionary<int, WreckDto>();
    // Wreck infos we handed to the game -> remote wreck id (to know what got looted).
    internal static readonly Dictionary<AbandonnedSpaceShipInfo, string> HandedOut = new Dictionary<AbandonnedSpaceShipInfo, string>();

    HashSet<string> looted = new HashSet<string>();
    List<WreckDto> pending = new List<WreckDto>();
    WreckDto[] lastFetched = new WreckDto[0];
    string lootedPath, pendingPath;
    bool busy;

    static readonly FieldInfo ListField = AccessTools.Field(typeof(CemeteryManager), "userDerivingShips");
    static readonly MethodInfo XmlEncode = AccessTools.Method(typeof(CemeteryManager), "XMLEncode");
    static readonly MethodInfo XmlDecode = AccessTools.Method(typeof(CemeteryManager), "DecodeFromXML");

    [Serializable] public class WreckDto { public string id; public string playerId; public string player; public int starIndex; public string xml; public long time; }
    [Serializable] public class WreckList { public WreckDto[] wrecks; }
    [Serializable] public class PendingList { public WreckDto[] items; }

    void Awake()
    {
        I = this;
        Log = Logger;
        cfgServer = Config.Bind("Server", "Url", "http://localhost:8787", "Shared Wrecks server address (no trailing slash).");
        cfgPoll = Config.Bind("Server", "PollSeconds", 60f, "How often to download new wrecks.");
        cfgName = Config.Bind("Player", "Name", "Pilot-" + UnityEngine.Random.Range(1000, 9999), "Name shown to others on your wrecks.");
        cfgPlayerId = Config.Bind("Player", "Id", "", "Random id for your wrecks; generated automatically.");
        cfgUpload = Config.Bind("Player", "UploadMyWrecks", true, "Send your ship to the server when you die.");
        cfgShowOwn = Config.Bind("Player", "ShowMyOwnWrecks", false, "Also receive your own uploaded wrecks (useful for testing alone).");
        if (string.IsNullOrEmpty(cfgPlayerId.Value)) cfgPlayerId.Value = Guid.NewGuid().ToString();

        string dir = Path.GetDirectoryName(Config.ConfigFilePath);
        lootedPath = Path.Combine(dir, "sharedwrecks_looted.txt");
        pendingPath = Path.Combine(dir, "sharedwrecks_pending.json");
        if (File.Exists(lootedPath)) foreach (var l in File.ReadAllLines(lootedPath)) if (l.Trim().Length > 0) looted.Add(l.Trim());
        if (File.Exists(pendingPath))
        {
            try { var p = JsonUtility.FromJson<PendingList>(File.ReadAllText(pendingPath)); if (p != null && p.items != null) pending.AddRange(p.items); }
            catch (Exception e) { Log.LogWarning("Could not read pending uploads: " + e.Message); }
        }

        new Harmony("outthere.sharedwrecks").PatchAll(Assembly.GetExecutingAssembly());
        StartCoroutine(Loop());
        Log.LogInfo("Shared Wrecks loaded. Server: " + cfgServer.Value + ", pilot: " + cfgName.Value);
    }

    IEnumerator Loop()
    {
        while (true)
        {
            yield return Sync();
            yield return new WaitForSecondsRealtime(Mathf.Max(10f, cfgPoll.Value));
        }
    }

    internal void SyncSoon() { if (!busy) StartCoroutine(Sync()); }

    IEnumerator Sync()
    {
        if (busy) yield break;
        busy = true;
        // 1. Upload anything waiting.
        while (pending.Count > 0)
        {
            WreckDto w = pending[0];
            var req = new UnityWebRequest(cfgServer.Value + "/wrecks", "POST");
            req.uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes(JsonUtility.ToJson(w)));
            req.downloadHandler = new DownloadHandlerBuffer();
            req.SetRequestHeader("Content-Type", "application/json");
            req.timeout = 15;
            yield return req.SendWebRequest();
            bool ok = !req.isNetworkError && !req.isHttpError;
            long code = req.responseCode;
            req.Dispose();
            if (ok) { pending.RemoveAt(0); SavePending(); Log.LogInfo("Uploaded wreck " + w.id + " (star " + w.starIndex + ")"); }
            else if (code >= 400 && code < 500) { pending.RemoveAt(0); SavePending(); Log.LogWarning("Server rejected wreck " + w.id + ": HTTP " + code); }
            else { Log.LogWarning("Upload failed (" + code + "), will retry later."); break; }
        }
        // 2. Download everyone's wrecks.
        var get = UnityWebRequest.Get(cfgServer.Value + "/wrecks.txt");
        get.timeout = 15;
        yield return get.SendWebRequest();
        if (get.isNetworkError || get.isHttpError)
            Log.LogWarning("Could not reach wreck server: " + get.error);
        else
        {
            try
            {
                lastFetched = ParseLines(get.downloadHandler.text);
                Rebuild();
            }
            catch (Exception e) { Log.LogWarning("Bad server response: " + e.Message); }
        }
        get.Dispose();
        busy = false;
    }

    static string FromB64(string s) { return Encoding.UTF8.GetString(Convert.FromBase64String(s)); }

    static WreckDto[] ParseLines(string text)
    {
        var result = new List<WreckDto>();
        if (string.IsNullOrEmpty(text)) return result.ToArray();
        foreach (string raw in text.Split('\n'))
        {
            string line = raw.Trim();
            if (line.Length == 0) continue;
            string[] p = line.Split('\t');
            if (p.Length < 6) continue;
            try
            {
                var w = new WreckDto();
                w.id = p[0];
                w.playerId = p[1];
                w.player = FromB64(p[2]);
                w.starIndex = int.Parse(p[3]);
                w.time = long.Parse(p[4]);
                w.xml = FromB64(p[5]);
                result.Add(w);
            }
            catch (Exception e) { Log.LogWarning("Skipping bad wreck line: " + e.Message); }
        }
        return result.ToArray();
    }

    void Rebuild()
    {
        ByStar.Clear();
        int skipLooted = 0, skipOwn = 0, skipBad = 0;
        foreach (var w in lastFetched)
        {
            if (w == null || string.IsNullOrEmpty(w.xml) || w.starIndex < 1) { skipBad++; continue; }
            if (looted.Contains(w.id)) { skipLooted++; continue; }
            if (!cfgShowOwn.Value && w.playerId == cfgPlayerId.Value) { skipOwn++; continue; }
            WreckDto cur;
            if (!ByStar.TryGetValue(w.starIndex, out cur) || w.time > cur.time) ByStar[w.starIndex] = w;
        }
        string summary = lastFetched.Length + " on server, " + ByStar.Count + " stars with a shared wreck (skipped: "
            + skipLooted + " looted, " + skipOwn + " yours, " + skipBad + " invalid)";
        if (summary != lastSummary) { Log.LogInfo(summary); lastSummary = summary; }
    }
    string lastSummary;

    void SavePending()
    {
        var p = new PendingList(); p.items = pending.ToArray();
        File.WriteAllText(pendingPath, JsonUtility.ToJson(p));
    }

    internal void MarkLooted(string id)
    {
        if (id == null || !looted.Add(id)) return;
        File.AppendAllText(lootedPath, id + Environment.NewLine);
        Rebuild();
        Log.LogInfo("Looted remote wreck " + id);
    }

    // ---- Cemetery helpers (the game's list is private; swap it to reuse its XML code) ----

    internal static IList GetList(CemeteryManager cm) { return (IList)ListField.GetValue(cm); }
    static readonly MethodInfo SaveCem = AccessTools.Method(typeof(CemeteryManager), "SaveCemetery");

    // Your own Cemetery keeps only your last run: drop every local wreck except 'keep' and save.
    internal static void KeepOnlyLocal(CemeteryManager cm, object keep)
    {
        IList list = GetList(cm);
        if (list == null || list.Count <= 1 || keep == null) return;
        int before = list.Count;
        for (int i = list.Count - 1; i >= 0; i--) if (!ReferenceEquals(list[i], keep)) list.RemoveAt(i);
        SaveCem.Invoke(cm, null);
        Log.LogInfo("Kept only your last run's wreck (star " + ((CemeteryManager.UserDerivingSpaceShipInfo)keep).starIndex + "), removed " + (before - list.Count) + " older.");
    }

    internal static string EncodeOne(CemeteryManager cm, object entry)
    {
        object saved = ListField.GetValue(cm);
        IList tmp = (IList)Activator.CreateInstance(ListField.FieldType);
        tmp.Add(entry);
        ListField.SetValue(cm, tmp);
        try { return (string)XmlEncode.Invoke(cm, null); }
        finally { ListField.SetValue(cm, saved); }
    }

    internal static AbandonnedSpaceShipInfo DecodeOne(CemeteryManager cm, string xml)
    {
        object saved = ListField.GetValue(cm);
        IList tmp = (IList)Activator.CreateInstance(ListField.FieldType);
        ListField.SetValue(cm, tmp);
        try
        {
            XmlDecode.Invoke(cm, new object[] { xml });
            if (tmp.Count == 0) return null;
            var info = ((CemeteryManager.UserDerivingSpaceShipInfo)tmp[0]).spaceShipInfo;
            if (info != null) info.IsUserGenerated = true;
            return info;
        }
        catch (Exception e) { Log.LogWarning("Could not decode a remote wreck: " + (e.InnerException ?? e).Message); return null; }
        finally { ListField.SetValue(cm, saved); }
    }

    internal static object FindLocal(CemeteryManager cm, int starIndex)
    {
        foreach (CemeteryManager.UserDerivingSpaceShipInfo u in GetList(cm))
            if (u.starIndex == starIndex) return u;
        return null;
    }

    internal void QueueUpload(int starIndex, string xml)
    {
        if (!cfgUpload.Value) return;
        var w = new WreckDto();
        w.id = Guid.NewGuid().ToString();
        w.playerId = cfgPlayerId.Value;
        w.player = cfgName.Value;
        w.starIndex = starIndex;
        w.xml = xml;
        pending.Add(w);
        SavePending();
        Log.LogInfo("Your wreck at star " + starIndex + " is queued for upload.");
        SyncSoon();
    }

    // ---- on-screen hints: wreck markers on the galaxy map, and a note in the current system ----
    GUIStyle mapStyle, noteStyle;

    // Name of the wreck at this star, or null if there is none.
    static string WreckLabel(Star star, CemeteryManager cm)
    {
        if (star.IsInitialized)
        {
            if (star.ListSpatialObjectInfos == null) return null;
            foreach (var o in star.ListSpatialObjectInfos)
            {
                var a = o as AbandonnedSpaceShipInfo;
                if (a == null || !a.IsUserGenerated || a.IsUsed) continue;
                string id;
                if (HandedOut.TryGetValue(a, out id))
                    foreach (var w in ByStar.Values) if (w.id == id) return w.player;
                return "a lost pilot";
            }
            return null;
        }
        if (cm != null && FindLocal(cm, star.Index) != null) return "you (an earlier run)";
        WreckDto r;
        return ByStar.TryGetValue(star.Index, out r) ? r.player : null;
    }

    static Vector2 ScreenPos(Star star)
    {
        Canvas c = star.GetComponentInParent<Canvas>();
        Camera cam = Camera.main;
        if (c != null) cam = c.renderMode == RenderMode.ScreenSpaceOverlay ? null : (c.worldCamera != null ? c.worldCamera : Camera.main);
        Vector2 p = RectTransformUtility.WorldToScreenPoint(cam, star.transform.position);
        return new Vector2(p.x, Screen.height - p.y);
    }

    void OnGUI()
    {
        if (Event.current.type != EventType.Repaint) return;
        var gm = GameplayManager.Instance;
        if (gm == null || gm.Player == null || gm.Parameters == null || !gm.Parameters.CemeteryGates) return;
        if (mapStyle == null)
        {
            mapStyle = new GUIStyle(GUI.skin.label); mapStyle.fontSize = 14; mapStyle.fontStyle = FontStyle.Bold;
            mapStyle.normal.textColor = new Color(1f, 0.75f, 0.3f);
            noteStyle = new GUIStyle(mapStyle); noteStyle.fontSize = 18;
        }
        var cm = CemeteryManager.Instance;
        GalaxyView gv = GalaxyView.Instance;

        try
        {
            if (gv != null && gv.isActiveAndEnabled && gv.Stars != null)
            {
                foreach (Star s in gv.Stars)
                {
                    if (s == null || !s.gameObject.activeInHierarchy) continue;
                    string who = WreckLabel(s, cm);
                    if (who == null) continue;
                    Vector2 p = ScreenPos(s);
                    if (p.x < 0 || p.y < 0 || p.x > Screen.width || p.y > Screen.height) continue;
                    GUI.Label(new Rect(p.x + 12, p.y - 10, 300, 24), "✖ wreck: " + who, mapStyle);
                }
            }

            Star cur = gm.Player.CurrentStar;
            if (cur != null)
            {
                string here = WreckLabel(cur, cm);
                if (here != null)
                    GUI.Label(new Rect(20, Screen.height - 40, 800, 30), "Distress beacon: the wreck of " + here + " drifts in this system.", noteStyle);
            }
        }
        catch (Exception e)
        {
            if (!guiErrorLogged) { Log.LogError("Overlay failed: " + e); guiErrorLogged = true; }
        }
    }
    bool guiErrorLogged;
}

// ---------------------------- Harmony patches ----------------------------

// When you die: if the game recorded a new wreck, upload it.
[HarmonyPatch(typeof(CemeteryManager), "AddShipToCemetery")]
static class Patch_AddShipToCemetery
{
    static void Prefix(CemeteryManager __instance, int __1, out object __state)
    {
        __state = SharedWrecksPlugin.FindLocal(__instance, __1);
    }

    static void Postfix(CemeteryManager __instance, int __1, object __state)
    {
        try
        {
            object entry = SharedWrecksPlugin.FindLocal(__instance, __1);
            if (entry == null || ReferenceEquals(entry, __state)) return; // not recorded (too early, filtered...)
            string xml = SharedWrecksPlugin.EncodeOne(__instance, entry);
            SharedWrecksPlugin.I.QueueUpload(__1, xml);
            SharedWrecksPlugin.KeepOnlyLocal(__instance, entry);
        }
        catch (Exception e) { SharedWrecksPlugin.Log.LogError("Upload hook failed: " + e); }
    }
}

// When the game loads its Cemetery, trim older runs left from before (the list is in the order they were added).
[HarmonyPatch(typeof(CemeteryManager), "LoadCemetery")]
static class Patch_LoadCemetery
{
    static void Postfix(CemeteryManager __instance)
    {
        try
        {
            IList list = SharedWrecksPlugin.GetList(__instance);
            if (list != null && list.Count > 1) SharedWrecksPlugin.KeepOnlyLocal(__instance, list[list.Count - 1]);
        }
        catch (Exception e) { SharedWrecksPlugin.Log.LogError("Cemetery trim failed: " + e); }
    }
}

// Star generation asks "is there a wreck here?": also answer yes for remote wrecks.
[HarmonyPatch(typeof(CemeteryManager), "HasDerivingSpaceShip")]
static class Patch_HasDerivingSpaceShip
{
    static void Postfix(int __0, ref bool __result)
    {
        if (__result) return;
        var gm = GameplayManager.Instance;
        if (gm == null || gm.Parameters == null || !gm.Parameters.CemeteryGates) return;
        if (SharedWrecksPlugin.ByStar.ContainsKey(__0)) __result = true;
    }
}

// ...and hand over the remote wreck (a fresh copy) when no local one exists.
[HarmonyPatch(typeof(CemeteryManager), "GetDerivingSpaceShip")]
static class Patch_GetDerivingSpaceShip
{
    static void Postfix(CemeteryManager __instance, int __0, ref AbandonnedSpaceShipInfo __result)
    {
        if (__result != null) return;
        SharedWrecksPlugin.WreckDto w;
        if (!SharedWrecksPlugin.ByStar.TryGetValue(__0, out w)) return;
        var info = SharedWrecksPlugin.DecodeOne(__instance, w.xml);
        if (info == null) return;
        SharedWrecksPlugin.HandedOut[info] = w.id;
        __result = info;
        SharedWrecksPlugin.Log.LogInfo("Placed " + w.player + "'s wreck at star " + __0);
    }
}

// Boarding a user-generated wreck: if it was a remote one, never show it again.
[HarmonyPatch(typeof(AbandonedSpaceShipView), "VisitUserGeneratedShip")]
static class Patch_VisitUserGeneratedShip
{
    static void Prefix()
    {
        try
        {
            var gm = GameplayManager.Instance;
            Star star = gm.Player.CurrentStar;
            var info = star.GetSelectedInfo<AbandonnedSpaceShipInfo>();
            string id;
            if (info != null && SharedWrecksPlugin.HandedOut.TryGetValue(info, out id))
            {
                SharedWrecksPlugin.I.MarkLooted(id);
                return;
            }
            // Wreck came from a saved game: match by star if no local wreck explains it.
            SharedWrecksPlugin.WreckDto w;
            if (info != null && info.IsUserGenerated
                && SharedWrecksPlugin.FindLocal(CemeteryManager.Instance, star.Index) == null
                && SharedWrecksPlugin.ByStar.TryGetValue(star.Index, out w))
                SharedWrecksPlugin.I.MarkLooted(w.id);
        }
        catch (Exception e) { SharedWrecksPlugin.Log.LogError("Visit hook failed: " + e); }
    }
}
