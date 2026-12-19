const path='/home/claude/testbuild/AeroChat/server.js';
process.env.PORT='8799'; process.env.AEROCHAT_TEST_SIGNUP='1';
const fs=require('fs'); fs.rmSync('/tmp/shot/data',{recursive:true,force:true}); fs.mkdirSync('/tmp/shot/data');
require(path).start({dataDir:'/tmp/shot/data',log:()=>{}}).then(()=>console.log('up'));
