/* Sentences. "|" separates cars, "_" joins words that ride in one car.
   r = roles for colour (w who, d does, t thing, p place). x = extra car that is not needed.
   Chain levels use rounds: chain = cars already on the track, tray = cars to shoot. */
window.CONTENT={
 "levels":[
  {"id":"l1","n":1,"name":"Level 1","say":true,"texts":[
    {"id":"dog","s":[
      {"t":"This|is|my|dog","p":".","r":"wdtt"},
      {"t":"His|name|is|Max","p":".","r":"wwdt"},
      {"t":"Max|can|run","p":".","r":"wdd"},
      {"t":"He|likes|balls","p":".","r":"wdt"},
      {"t":"I|love|Max","p":"!","r":"wdt"}]},
    {"id":"frog","s":[
      {"t":"I|am|a|frog","p":".","r":"wdtt"},
      {"t":"I|am|green","p":".","r":"wdt"},
      {"t":"I|can|jump","p":".","r":"wdd"},
      {"t":"I|eat|flies","p":".","r":"wdt"},
      {"t":"Look|at|me","p":"!","r":"dpt"}]}]},
  {"id":"l3","n":2,"name":"Level 3","say":false,"texts":[
    {"id":"beach","s":[
      {"t":"It|is|a|sunny|day","p":"."},
      {"t":"We|are|at_the_beach","p":"."},
      {"t":"Dad|is|swimming|in_the_sea","p":"."},
      {"t":"I|can|see|a|boat|on|the|water","p":"."},
      {"t":"There|is|a|crab|on|my|hat","p":"!","odd":{"There is my hat on a crab":"beach4b"}}]},
    {"id":"park","s":[
      {"t":"I|am|in_the_park","p":"."},
      {"t":"My|kite|is|in_the_tree","p":"."},
      {"t":"Mom|is|sitting|under|the|tree","p":"."},
      {"t":"She|has|a|ball|in|her|bag","p":"."},
      {"t":"We|play|football|on|the|grass","p":"!"}]}]},
  {"id":"mix","n":3,"name":"Mix-up","say":false,"texts":[
    {"id":"cat","s":[
      {"t":"I|have|a|cat","p":"."},
      {"t":"Her|name|is|Coco","p":"."},
      {"t":"She|likes|milk","p":"."},
      {"t":"Coco|sleeps|under_my_bed","p":"."},
      {"t":"She|is|very|happy","p":"."}],
     "rounds":[
      {"s":[0,1],"chain":"I|a|cat|Her|name|Coco","tray":"have|is"},
      {"s":[2,3],"chain":"Coco|sleeps|She|likes|milk|under_my_bed","tray":""},
      {"s":[4],"chain":"","tray":"She|is|very|happy|are"}]},
    {"id":"robot","s":[
      {"t":"This|is|my|robot","p":"."},
      {"t":"It|can|dance","p":"."},
      {"t":"The|robot|has|big|feet","p":"."},
      {"t":"It|lives|in_my_room","p":"."},
      {"t":"We|are|good|friends","p":"!"}],
     "rounds":[
      {"s":[0,1],"chain":"This|my|robot|It|dance","tray":"is|can"},
      {"s":[2,3],"chain":"It|lives|The|robot|has|big|feet|in_my_room","tray":""},
      {"s":[4],"chain":"","tray":"We|are|good|friends|is"}]}]},
  {"id":"exp","n":4,"name":"Express","say":false,"join":"l3"},
  {"id":"l6","n":5,"name":"Big level","say":false,"texts":[
    {"id":"lunch","s":[
      {"t":"The|dog|that|has|a|red|ball|is|Max","p":"."},
      {"t":"He|was|so|hungry|that|he|ate|my|lunch","p":"."},
      {"t":"My|lunch|was|made|by|my|dad","p":"."},
      {"t":"I|have|never|seen|such|a|hungry|dog","p":"!"},
      {"t":"Although|I|was|angry,|I|gave|him|a|hug","p":"."}]},
    {"id":"window","s":[
      {"t":"The|window|was|broken|by|a|ball","p":"."},
      {"t":"The|boy|who|kicked|it|is|my|brother","p":"."},
      {"t":"He|was|too|scared|to|come|home","p":"."},
      {"t":"Do|you|know|where|he|is|hiding","p":"?"},
      {"t":"He|has|been|under|my|bed|since|lunch","p":"!"}]}]}
 ],
 "talk":{
  "train":"Let's build the train!","dino":"Let's build the dinosaur!","bug":"Let's build the caterpillar!","dragon":"Let's build the dragon!","rocket":"Let's build the rocket!",
  "tap":"Tap a word. Then tap a space.","end":"Now put the period at the end!","ask":"Now put the question mark at the end!","bang":"Now put the exclamation point at the end!",
  "gap":"Some words are missing!","mix":"Two sentences are mixed up!","extra":"Watch out! One word is extra.",
  "no1":"Hmm, not yet. Listen.","no2":"These words are right. Keep going!","no3":"Try this word!","no4":"The period goes here!",
  "last":"Be careful! One more step!","dead_train":"Oh no! The train is gone!","dead_dino":"Oh no! The sand is too high!","dead_bug":"Oh no! The frog is full now!","dead_dragon":"Boom! Too many firecrackers!","dead_rocket":"Oh no! We fell into the black hole!",
  "again":"Let's start again!","ok1":"Great job!","ok2":"Perfect!","ok3":"Wow, amazing!","ok4":"You got it!",
  "story":"You did it! Here is your story.","win":"You finished everything! Super!","funny":"Ha ha! That's a funny one!",
  "pick":"Where do you want to start?"}
};
