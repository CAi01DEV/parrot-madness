
(() => {
    const memories = [];
    let lastReplay = 0;

    window.ParrotMemory = {
        remember(samples) {
            if (!samples?.length) return;
            memories.push(samples.slice());
            if (memories.length > 5) memories.shift();
        },

        surprise(current, chaos) {
            if (memories.length < 2) return current;

            const now = performance.now();

            if (now - lastReplay < 15000) return current;
            if (Math.random() > chaos * .22) return current;

            lastReplay = now;

            const i = Math.floor(
                Math.random() * (memories.length - 1)
            );

            return memories[i].slice();
        },

        clear() {
            memories.length = 0;
            lastReplay = 0;
        }
    };

    window.addEventListener("pagehide", () => {
        window.ParrotMemory.clear();
    });
})();
