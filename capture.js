class ParrotCapture extends AudioWorkletProcessor {
    constructor(){
        super();
        this.block = new Float32Array(1024);
        this.offset = 0;
    }

    process(inputs, outputs){
        const input = inputs[0]?.[0];

        if(input){
            for(const sample of input){
                this.block[this.offset++] = sample;

                if(this.offset === this.block.length){
                    this.port.postMessage(
                        this.block,
                        [this.block.buffer]
                    );
                    this.block = new Float32Array(1024);
                    this.offset = 0;
                }
            }
        }

        for(const channel of outputs[0] || []){
            channel.fill(0);
        }

        return true;
    }
}

registerProcessor("parrot-capture", ParrotCapture);
