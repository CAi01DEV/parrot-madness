let reactionCache = new Map();

async function parrotComment(name){
    if(!active || state !== "listening") return;

    const token = generation;
    state = "processing";

    try {
        const key = name + ":" + rate;
        let raw = reactionCache.get(key);

        if(!raw){
            const response = await fetch(
                "audio/reactions/" + name + ".wav"
            );

            if(!response.ok) throw Error("Audio unavailable");

            const buffer = await ctx.decodeAudioData(
                await response.arrayBuffer()
            );

            raw = buffer.getChannelData(0).slice();
            reactionCache.set(key, raw);
        }

        if(!active || token !== generation) return;

        const index = $("mode").value === "horror"
            ? 14 : Math.floor(Math.random() * 9);

        status("Hey, human!");
        play(effects(raw, profiles[index]), "Random comment");

    } catch(error){
        console.error(error);
        
        if(active && token === generation){
            listening();
            chirp();
        }

    }
}

function randomReaction(){
    if(!active || state !== "listening") return;

    const roll = Math.random();

    if(!$("idleComments").checked){
        birdReaction();
        return;
    }

    if(roll < .65){
        randomSpokenReaction();
    }else if(roll < .95){
        birdReaction();
    }else{
        chirp();
    }
}

function randomSpokenReaction(){
    if(!active || state !== "listening") return;



    let names = [
        "hello", "seriously", "boring", "crazy",
        "funny", "again", "omg", "kidding",
        "noway", "bro", "wow", "brilliant",
        "excuse", "unbelievable", "really",
        "help", "mommy", "food", "cookie",
        "police", "banana", "nope", "yes",
        "boss", "problem", "dance", "party",
        "crazy2", "beautiful", "laugh",
        "shocked", "awkward", "attention",
        "whatever", "talk", "chicken", "genius"
    ];

    if($("mode").value === "horror"){
        names = [
            "watching", "behind", "closer",
            "creepy", "run", "dark", "secret"
        ];
    } else if(!$("family").checked){
        names.push(
            "wtf", "hell", "shit", "shutup",
            "wtf2", "bullshit", "damn",
            "hell2", "beer"
        );
    }

    parrotComment(
        names[Math.floor(Math.random()*names.length)]
    );
}

$("bird").addEventListener("click",()=>{
    if(!active || state !== "listening") return;

    const names = ["stop", "ouch", "seriously"];

    if(!$("family").checked) names.push("wtf");

    parrotComment(names[Math.floor(Math.random()*names.length)]);
});


// REACTION_PRELOAD_V1

async function preloadReactions(){
    const audio=ctx;
    const token=generation;

    try{
        const response=await fetch(
            "audio/reactions/manifest.json"
        );

        const names=await response.json();

        for(const name of names){
            if(!active || token!==generation)return;

            const key=name+":"+rate;

            if(reactionCache.has(key))continue;

            const file=await fetch(
                "audio/reactions/"+name+".wav"
            );

            if(!file.ok)continue;

            const buffer=await audio.decodeAudioData(
                await file.arrayBuffer()
            );

            if(token!==generation)return;

            reactionCache.set(
                key,
                buffer.getChannelData(0).slice()
            );
        }

        console.log("Reaction sounds preloaded.");

    }catch(error){
        console.warn("Reaction preload:",error);
    }
}


async function birdReaction(){
    if(!active || state!=="listening")return;

    state="processing";
    const token=generation;
    const audio=ctx;

    const names=[
        "squawk","whistle","giggle",
        "surprise","angry"
    ];

    const name=names[
        Math.floor(Math.random()*names.length)
    ];

    try{
        const response=await fetch(
            "audio/birds/"+name+".wav"
        );

        if(!response.ok)throw Error("Sound unavailable");

        const buffer=await audio.decodeAudioData(
            await response.arrayBuffer()
        );

        if(!active || token!==generation)return;

        status(name==="giggle"?"HAHAHA!":"Squawk!");
        play(
            normalize(buffer.getChannelData(0).slice()),
            name
        );

    }catch(error){
        
        console.error("Bird audio failed:",error);

        if(active && token===generation){
            listening();
            chirp();
        }

    }
}

// IDLE_BIRD_FIX_V1

let birdTestIndex=0;

$("birdSoundTest")?.addEventListener("click",async()=>{
    if(!active || state!=="listening"){
        status("Enable microphone first");
        return;
    }

    const names=[
        "squawk",
        "whistle",
        "giggle",
        "surprise",
        "angry"
    ];

    const name=names[birdTestIndex++ % names.length];
    const token=generation;

    state="processing";

    try{
        const response=await fetch(
            "audio/birds/"+name+".wav"
        );

        if(!response.ok){
            throw Error("HTTP "+response.status);
        }

        const buffer=await ctx.decodeAudioData(
            await response.arrayBuffer()
        );

        if(!active || token!==generation)return;

        status("Sound test: "+name);

        play(
            normalize(buffer.getChannelData(0).slice()),
            name
        );

    }catch(error){
        console.error("Bird sound error:",error);

        if(active && token===generation){
            listening();
            status("Sound error: "+error.message);
        }
    }
});
