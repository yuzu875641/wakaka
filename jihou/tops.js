const messageedit = require('../suisho/message');
const getCWdata = require('../suisho/cwdata');

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY; 

const supabase = createClient(supabaseUrl, supabaseKey);

async function welcomesave() {
  
  const { data, error } = await supabase
    .from('tops')
    .insert([
      { roomId: roomId,
        welcomems: wlMessage,
      }
  ]);
   

  return;
}