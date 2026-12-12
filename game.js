"use strict";

const $ = id => document.getElementById(id);
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));

const profiles = [
    {name:"Amazon",pitch:1.55,speed:1.18,hp:500,lp:6500,grit:1.2,vib:0.025},
    {name:"African Grey",pitch:1.22,speed:.98,hp:350,lp:5200,grit:2.1,vib:.012},
    {name:"Grumpy Macaw",pitch:1.13,speed:.87,hp:280,lp:3800,grit:3.8,vib:.04},
    {name:"Crazy Cockatoo",pitch:1.92,speed:1.35,hp:850,lp:8500,grit:2.4,vib:.10},
    {name:"Budgie",pitch:2.18,speed:1.50,hp:1050,lp:9200,grit:1.1,vib:.05},
    {name:"Baby Bird",pitch:1.85,speed:.96,hp:650,lp:7500,grit:1.1,vib:.08},
    {name:"Pirate Parrot",pitch:1.35,speed:.83,hp:380,lp:4400,grit:4.5,vib:.07},
    {name:"Hysterical",pitch:1.72,speed:1.42,hp:500,lp:7000,grit:2,vib:.12,stutter:true},
    {name:"Drunken Bird",pitch:1.26,speed:.75,hp:300,lp:5000,grit:2,vib:.18,slow:true},
    {name:"Demon Bird",pitch:.68,speed:.85,hp:130,lp:4200,grit:5,vib:.08,ring:28,dual:true},
    {name:"Ghost Bird",pitch:1.30,speed:.85,hp:600,lp:4300,grit:1,vib:.08,echo:.4},
    {name:"Cyber Parrot",pitch:1.38,speed:1,hp:450,lp:4500,grit:3,vib:0,ring:70},
    {name:"Alien Bird",pitch:2.05,speed:1.05,hp:600,lp:7500,grit:2,vib:.16,ring:34},
    {name:"Glitch Bird",pitch:1.6,speed:1.30,hp:420,lp:7000,grit:4,vib:.09,stutter:true,ring:17},
    {name:"Nightmare",pitch:.82,speed:.8,hp:130,lp:5600,grit:4,vib:.22,dual:true,echo:.35}
];


// MADNESS_VOICES_V4

profiles.push(
    {
        name:"Tiny Squirrel",
        pitch:2.85,speed:1.75,
        hp:900,lp:10000,
        grit:1.15,vib:.06
    },
    {
        name:"Angry Monster",
        pitch:.46,speed:.69,
        hp:85,lp:2200,
        grit:6,vib:.035,dual:true
    },
    {
        name:"Broken Alien",
        pitch:1.45,speed:.82,
        hp:350,lp:5500,
        grit:3,vib:.27,
        ring:110,stutter:true
    },
    {
        name:"Drunk Grandma",
        pitch:.92,speed:.66,
        hp:220,lp:3900,
        grit:1.5,vib:.32,slow:true
    },
    {
        name:"Cursed Telephone",
        pitch:1.65,speed:1.05,
        hp:1500,lp:2800,
        grit:5,vib:.015,ring:45
    },
    {
        name:"Double Trouble",
        pitch:1.95,speed:1.20,
        hp:400,lp:7000,
        grit:1.5,vib:.08,dual:true
    },
    {
        name:"Psycho Parrot",
        pitch:1.70,speed:1.45,
        hp:650,lp:8500,
        grit:2.5,vib:.36,stutter:true
    },
    {
        name:"Space Ghost",
        pitch:.75,speed:.92,
        hp:150,lp:4800,
        grit:1.3,vib:.14,echo:.65
    }
);


profiles.forEach((p,i)=>{
    const option=document.createElement("option");
    option.value=i;
    option.textContent=p.name;
    $("voice").append(option);
});

const pools={
    classic:[0,1,2,3,4,5,6],
    comedy:[0,3,4,5,6,7,8,13],
    party:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14],
    horror:[9,10,12,14],
    madness:profiles.map((_,i)=>i)
};


pools.comedy.push(15,18,20,21);
pools.party.push(15,17,18,19,20,21);
pools.horror.push(16,17,19,22);

let ctx, stream, source, recorder, silent, gain, analyser;

let player=null;
let active=false, state="off", generation=0, starting=false;
let rate=48000, noise=.006, calibration=0;
let noiseSum=0, noiseCount=0;
let onset=0, silence=0, duration=0, voiced=0;
let pre=[], recording=[];
let previous=0, hp=0, lp=0;
let cooldown=0, lastProfile=-1, nextReaction=0;

// CLEAN_STATUS_V1

function status(text){
    const technical = /permission|denied|blocked|unavailable|disabled|calibrat|allow microphone|error|enable microphone|https|localhost/i;

    $("status").textContent =
        text;
}

function scheduleReaction(){
    const chaos = Number($("chaos").value)/100;
    const mode = $("mode").value;

    const timings = {
        classic:  [5, 10],
        comedy:   [2, 4],
        party:    [1.5, 3.5],
        horror:   [3, 8],
        madness:  [1.5, 3.5]
    };

    const [min,max] = timings[mode] || timings.classic;

    const seconds =
        min + Math.random()*(max-min)
        + (1-chaos)*(mode==='classic'?8:2);

    nextReaction = performance.now() + seconds*1000;
}

function listening(){
    if(!active)return;
    const firstListen = state === "calibration";
    state="listening";
    pre=[];
    recording=[];
    onset=silence=duration=voiced=0;
    cooldown=performance.now()+(firstListen?100:850);

    stream?.getAudioTracks().forEach(track=>{
        track.enabled=true;
    });

    previous=hp=lp=0;
    status("I'm listening...");
    $("bird").classList.remove("speaking");
    $("jaw").setAttribute("cy",184);

    scheduleReaction();

    if(imitationFinished){
        imitationFinished=false;

        const chaosLevel=Number($("chaos").value)/100;
        const mode=$("mode").value;

        if(mode!=="classic" &&
           chaosLevel>0 &&
           Math.random()<(mode==="madness"?.85:.40)*chaosLevel){
            nextReaction=performance.now()+1000+Math.random()*800;
        }
    }
}

function stop(){
    imitationFinished=false;

    window.ParrotMemory?.clear();
    generation++;
    active=false;
    starting=false;
    state="off";

    if(player){
        player.onended=null;
        try{player.stop()}catch{}
        player=null;
    }

    stream?.getTracks().forEach(t=>t.stop());
    recorder?.disconnect();
    source?.disconnect();
    silent?.disconnect();

    if(ctx && ctx.state!=="closed"){
        ctx.close().catch(()=>{});
    }

    stream=null;
    recorder=null;
    pre=[];
    recording=[];
    $("mic").textContent="Start listening";
    $("mic").classList.remove("active");
    $("bird").classList.remove("speaking");
    $("meter").style.width="0%";
    status("Microphone disabled");
}

async function start(){
    if(active || starting){stop();return}

    starting=true;
    const token=++generation;

    try{
        if(!navigator.mediaDevices?.getUserMedia){
            throw Error("Microphone unavailable. Use HTTPS or localhost.");
        }

        status("Allow microphone access...");

        ctx=new AudioContext();
        await ctx.resume();

        const newStream=await navigator.mediaDevices.getUserMedia({
            audio:{
                channelCount:1,
                echoCancellation:true,
                noiseSuppression:true,
                autoGainControl:false
            }
        });

        if(token!==generation){
            newStream.getTracks().forEach(t=>t.stop());
            return;
        }

        stream=newStream;
        rate=ctx.sampleRate;

        await ctx.audioWorklet.addModule("capture.js");

        if(token!==generation)return;

        source=ctx.createMediaStreamSource(stream);
        recorder=new AudioWorkletNode(ctx,"parrot-capture");

        silent=ctx.createGain();
        silent.gain.value=0;

        source.connect(recorder).connect(silent).connect(ctx.destination);

        gain=ctx.createGain();
        gain.gain.value=Number($("volume").value)/100;
        analyser=ctx.createAnalyser();
        analyser.fftSize=256;
        gain.connect(analyser).connect(ctx.destination);

        recorder.port.onmessage=e=>capture(e.data);

        active=true;
        starting=false;
        state="calibration";
        calibration=.40;
        noiseSum=noiseCount=0;
        previous=hp=lp=0;

        $("mic").classList.add("active");
        $("mic").textContent="Stop listening";
        status("Stay quiet: calibrating...");

    }catch(error){
        if(token!==generation)return;
        stop();
        status(error.name==="NotAllowedError"
            ?"Microphone permission denied or blocked"
            :error.message);
    }
}

function capture(samples){
    if(!active || state==="speaking" || state==="processing")return;

    let energy=0;
    const dt=samples.length/rate;
    const a=Math.exp(-2*Math.PI*180/rate);
    const b=1-Math.exp(-2*Math.PI*4200/rate);

    for(const x of samples){
        hp=a*(hp+x-previous);
        previous=x;
        lp+=b*(hp-lp);
        energy+=lp*lp;
    }

    const rms=Math.sqrt(energy/samples.length);
    $("meter").style.width=clamp(rms*650,0,100)+"%";

    if(state==="calibration"){
        calibration-=dt;
        noiseSum+=rms*rms;
        noiseCount++;

        if(calibration<=0){
            noise=clamp(Math.sqrt(noiseSum/noiseCount),.001,.08);
            listening();
        }
        return;
    }

    if(performance.now()<cooldown)return;

    const sensitivity=Number($("sensitivity").value)/100;
    const threshold=Math.max(.006+(1-sensitivity)*.035,noise*2.3);

    if(state==="listening"){
        pre.push(samples);

        while(pre.length>Math.ceil(rate*.32/1024)){
            pre.shift();
        }

        if(rms<threshold){
            noise=clamp(noise*.993+rms*.007,.001,.08);
            onset=Math.max(0,onset-dt*2);
        }else{
            onset+=dt;
        }

        if(onset>=.065){
            state="recording";
            recording=pre.slice();
            duration=onset;
            voiced=onset;
            silence=0;
            status("Oh? What did you say?");
        }

    }else if(state==="recording"){
        recording.push(samples);
        duration+=dt;

        if(rms<threshold*.65){
            silence+=dt;
        }else{
            silence=0;
            voiced+=dt;
        }

        if(silence>=.30 || duration>=8){
            if(voiced>=.15){
                respond();
            }else{
                listening();
            }
        }
    }
}

function merge(chunks){
    const n=chunks.reduce((a,b)=>a+b.length,0);
    const out=new Float32Array(n);
    let offset=0;

    for(const c of chunks){
        out.set(c,offset);
        offset+=c.length;
    }

    return out;
}

function pickVoice(){
    const manual=Number($("voice").value);
    if(manual>=0)return manual;

    let candidates=pools[$("mode").value]
        .filter(i=>i!==lastProfile);

    if(!candidates.length)candidates=[0];

    return candidates[Math.floor(Math.random()*candidates.length)];
}

// Granular pitch transformation with overlapping windows.
function grainShift(input,p){
    const grain=Math.round(rate*.045);
    const hop=Math.round(grain*.25);

    const length=Math.max(1,Math.floor(input.length/p.speed));
    const out=new Float32Array(length);
    const weight=new Float32Array(length);

    const pitch=p.pitch*(.97+Math.random()*.06);

    for(let start=-grain;start<length;start+=hop){
        const t=Math.max(0,start)/rate;
        const modulation=Math.sin(t*(p.slow?8:33))*p.vib;
        const ratio=pitch*(1+modulation);
        const center=(start+grain/2)*p.speed;

        for(let j=0;j<grain;j++){
            const target=start+j;
            if(target<0 || target>=length)continue;

            const index=center+(j-grain/2)*ratio;
            const k=Math.floor(index);

            if(k<0 || k+1>=input.length)continue;

            const fraction=index-k;
            const x=input[k]*(1-fraction)+input[k+1]*fraction;
            const window=.5-.5*Math.cos(2*Math.PI*j/(grain-1));

            out[target]+=x*window;
            weight[target]+=window;
        }
    }

    for(let i=0;i<length;i++){
        if(weight[i]>.0001)out[i]/=weight[i];
    }

    return out;
}

function effects(input,p){
    let out=grainShift(input,p);

    let prev=0, high=0, low=0;
    const a=Math.exp(-2*Math.PI*p.hp/rate);
    const b=1-Math.exp(-2*Math.PI*p.lp/rate);

    for(let i=0;i<out.length;i++){
        const x=out[i];

        high=a*(high+x-prev);
        prev=x;
        low+=b*(high-low);

        let value=Math.tanh(low*p.grit*4)/2;

        if(p.ring){
            value*=.55+.45*Math.sin(2*Math.PI*p.ring*i/rate);
        }

        out[i]=value;
    }

    if(p.dual){
        const shadow=grainShift(input,{
            ...p,pitch:p.pitch*.72
        });

        for(let i=0;i<out.length;i++){
            out[i]=out[i]*.72+(shadow[i]||0)*.35;
        }
    }

    if(p.echo){
        const delay=Math.round(rate*.19);
        const expanded=new Float32Array(out.length+delay*3);

        out.forEach((v,i)=>{
            expanded[i]+=v;
            expanded[i+delay]+=v*p.echo;
            expanded[i+delay*2]+=v*p.echo*.5;
            expanded[i+delay*3]+=v*p.echo*.2;
        });

        out=expanded;
    }

    if(p.stutter && out.length>rate*.4){
        const part=out.slice(0,Math.round(rate*.13));
        const repeat=new Float32Array(out.length+part.length*2);

        repeat.set(part,0);
        repeat.set(part,part.length);
        repeat.set(out,part.length*2);
        out=repeat;
    }

    return normalize(out);
}

function normalize(out){
    let energy=0, peak=0, count=0;

    for(const v of out){
        if(!Number.isFinite(v))continue;
        if(Math.abs(v)>.005){
            energy+=v*v;
            count++;
        }
        peak=Math.max(peak,Math.abs(v));
    }

    const rms=Math.sqrt(energy/Math.max(1,count));
    const scale=Math.min(5,.16/Math.max(.001,rms));

    for(let i=0;i<out.length;i++){
        const fade=clamp(
            Math.min(i,out.length-i-1)/(rate*.012),0,1
        );

        out[i]=Math.tanh(out[i]*scale*1.3)*.65*fade;
    }

    return out;
}

function play(samples,name){
    if(!active)return;

    const buffer=ctx.createBuffer(1,samples.length,rate);
    buffer.copyToChannel(samples,0);

    player=ctx.createBufferSource();
    player.buffer=buffer;
    player.connect(gain);

    state="speaking";

    stream?.getAudioTracks().forEach(track=>{
        track.enabled=false;
    });

    pre=[];
    recording=[];

    $("profile").textContent=name;
    $("bird").classList.add("speaking");

    player.onended=()=>{
        player=null;
        listening();
    };

    player.start();
}

let imitationFinished=false;

function respond(){
    state="processing";
    status("Thinking...");

    const captured = merge(recording);
    window.ParrotMemory?.remember(captured);

    const raw = window.ParrotMemory?.surprise(
        captured,
        Number($("chaos").value)/100
    ) ?? captured;

    recording=[];
    pre=[];

    const index=pickVoice();
    const profile=profiles[index];
    lastProfile=index;

    const token=generation;

    setTimeout(()=>{
        if(token!==generation || !active)return;

        try{
            const output=effects(raw,profile);
            status("Squawk!");
            imitationFinished=true;
            play(output,profile.name);
        }catch(error){
            console.error(error);
            listening();
        }
    },25);
}

function chirp(){
    const laugh=Math.random()>.5;
    const duration=laugh?1.35:.8;
    const out=new Float32Array(Math.round(rate*duration));

    let phase=0;

    for(let i=0;i<out.length;i++){
        const t=i/rate;

        const f=laugh
            ?780+500*(1-(t%.23)/.23)
            :1700+550*Math.sin(t*12);

        phase+=2*Math.PI*f/rate;

        const envelope=laugh
            ?Math.pow(Math.sin(Math.PI*(t%.23)/.23),2)
            :Math.sin(Math.PI*t/duration);

        out[i]=(Math.sin(phase)+.22*Math.sin(phase*2))
            *envelope*.25*(1-t/duration);
    }

    status(laugh?"HAHAHAHA!":"*whistles*");
    play(normalize(out),laugh?"Crazy laugh":"Random whistle");
}

function tick(){
    requestAnimationFrame(tick);

    if(active && state==="speaking" && analyser){
        const data=new Uint8Array(analyser.fftSize);
        analyser.getByteTimeDomainData(data);

        let energy=0;

        for(const x of data){
            energy+=Math.pow((x-128)/128,2);
        }

        const rms=Math.sqrt(energy/data.length);
        $("jaw").setAttribute("cy",184+clamp(rms*160,0,28));

    }else if(active && state==="listening"
        && onset===0
        && performance.now()>cooldown
        && Number($("chaos").value)>0
        && performance.now()>nextReaction){

        randomReaction();
    }
}

$("mic").addEventListener("click",start);

$("volume").addEventListener("input",()=>{
    if(gain && active){
        gain.gain.value=Number($("volume").value)/100;
    }
});

$("mode").addEventListener("change",()=>{
    $("stage").classList.toggle("horror",$("mode").value==="horror");
    $("stage").classList.toggle("party",["party","madness"].includes($("mode").value));
    scheduleReaction();
});

$("chaos").addEventListener("input",scheduleReaction);

window.addEventListener("pagehide",stop);

document.addEventListener("visibilitychange",()=>{
    if(document.hidden && (active || starting))stop();
});

tick();

// PERSONALITY_WEB_V1

// ANTI_ECHO_V2

// PARROT_MEMORY_V1

// MADNESS_AUDIO_V4
