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
  const timenow = japanTime.toFormat('H');
  
  const { data, error } = await supabase
    .from('tops')
    .insert([
      { roomId: roomId,
        welcomems: wlMessage,
      }
  ]);
   

  return;
}