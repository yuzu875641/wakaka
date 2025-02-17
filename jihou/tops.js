const messageedit = require('../suisho/message');
const getCWdata = require('../suisho/cwdata');

const { createClient } = require('@supabase/supabase-js');
const { DateTime } = require('luxon');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY; 

const supabase = createClient(supabaseUrl, supabaseKey);

async function welcomesave() {
  const japanTime = DateTime.now().setZone('Asia/Tokyo');
  const today = japanTime.toFormat('yyyy-MM-dd');
  const timeh = japanTime.toFormat('H');
  
  const listS = await getCWdata.getChatworkRoomlist();
  const list = 
  
  const { data, error } = await supabase
    .from('tops')
    .insert([
      { list: roomId,
        welcomems: wlMessage,
      }
  ]);
   

  return;
}