// Ask an AI, read its answer, and ask again when the answer is wrong, saying why: the one way it is done (talk, the item kinds, and
// what writes a world, a town or a kit).
//   const { value, cost, seconds, retries, text } = await asked({ what, ask, read, tries })
//     what   whose answer it is, for the errors: "the keeper"
//     ask    problem => a promise of { text, cost, seconds }: problem null the first time, then what was wrong with the last answer,
//            in words, with that answer: { why, text }
//     read   text => the answer, read; it throws an Error saying what is wrong with it
//     tries  how many times to ask in all (3)
// A failure to reach the AI isn't asked again: it is thrown as it is.
async function asked({ what, ask, read, tries = 3 }) {
    let cost = 0, seconds = 0, problem = null;
    for (let retries = 0; ; retries++) {
        const a = await ask(problem);
        cost += a.cost;
        seconds += a.seconds;
        try { return { value: read(a.text), cost, seconds, retries, text: a.text }; }
        catch (e) {
            if (retries + 1 === tries) throw new Error(`${what}: ${e.message} (asked ${tries} times; the last answer: ${a.text.slice(0, 300)})`, { cause: e });
            console.log(`${new Date().toISOString()} ${what} ASKED AGAIN: ${e.message.slice(0, 160)}`);
            problem = { why: e.message, text: a.text };
        }
    }
}
// JSON from an AI's answer: its last ```json block if it has one, else the whole of it; an Error saying it isn't JSON.
function json(text) {
    const blocks = [...text.matchAll(/```json\s*\n([\s\S]*?)```/g)], body = blocks.length ? blocks[blocks.length - 1][1] : text.trim().replace(/^```\s*|\s*```$/g, "");
    try { return JSON.parse(body); } catch (e) { throw new Error(`it isn't JSON (${e.message})`, { cause: e }); }
}

module.exports = { asked, json };
