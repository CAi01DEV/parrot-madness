(() => {
    const bird = document.getElementById("bird");
    const eyes = document.getElementById("eyes");
    const pupils = document.getElementById("pupils");
    const stage = document.getElementById("stage");

    if(!bird || !eyes || !pupils || !stage) return;

    function blink(){
        eyes.classList.add("blink");

        setTimeout(() => {
            eyes.classList.remove("blink");
        }, 130);

        setTimeout(blink, 2400 + Math.random()*4200);
    }

    setTimeout(blink, 1800);

    stage.addEventListener("pointermove", event => {
        const rect = bird.getBoundingClientRect();

        const cx = rect.left + rect.width * .5;
        const cy = rect.top + rect.height * .3;

        const x = Math.max(-7, Math.min(7,
            (event.clientX-cx)/60));

        const y = Math.max(-5, Math.min(5,
            (event.clientY-cy)/60));

        pupils.setAttribute(
            "transform",
            `translate(${x} ${y})`
        );
    });

    stage.addEventListener("pointerleave", () => {
        pupils.removeAttribute("transform");
    });

    bird.addEventListener("click", () => {
        bird.classList.remove("surprised");

        requestAnimationFrame(() => {
            bird.classList.add("surprised");
        });

        setTimeout(() => {
            bird.classList.remove("surprised");
        }, 700);
    });
})();

// EXPRESSIONS_V2

(() => {
    const bird = document.getElementById("bird");
    const status = document.getElementById("status");

    if (!bird || !status) return;

    const expressions = [
        "curious",
        "thinking",
        "excited",
        "laughing"
    ];

    function updateExpression() {
        const message = status.textContent.toLowerCase();

        bird.classList.remove(...expressions);

        if (/haha|laugh|giggle/.test(message)) {
            bird.classList.add("laughing");
        } else if (/thinking/.test(message)) {
            bird.classList.add("thinking");
        } else if (/what did you say/.test(message)) {
            bird.classList.add("excited");
        } else if (/listening/.test(message)) {
            bird.classList.add("curious");
        } else if (/squawk/.test(message)) {
            bird.classList.add("excited");
        }
    }

    const observer = new MutationObserver(updateExpression);

    observer.observe(status, {
        childList: true,
        characterData: true,
        subtree: true
    });

    updateExpression();

    let timer;

    bird.addEventListener("click", () => {
        clearTimeout(timer);

        if (bird.classList.contains("speaking")) return;

        bird.classList.remove(...expressions);

        const expression = expressions[
            Math.floor(Math.random() * expressions.length)
        ];

        bird.classList.add(expression);

        timer = setTimeout(updateExpression, 900);
    });
})();

