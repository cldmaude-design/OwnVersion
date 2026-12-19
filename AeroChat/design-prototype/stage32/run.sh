pkill -f /tmp/shot/live.js; sleep 1
(node /tmp/shot/live.js > /tmp/shot/srv.log 2>&1 &)
sleep 3; cd /tmp/shot && python3 proto.py 2>&1 | tail -1
