// Rule-based check that works even when AI is down. It is deliberately broad and still not complete.
const patterns=/suicid|kill (myself|me)|end (my life|it all)|want(ed)? to die|wanna die|self[- ]?harm|hurt(ing)? myself|cut(ting)? myself|no reason to live|better off without me|can'?t go on|marna chaht|mar jaana|khudkushi|aatmahatya|आत्महत्या|मरना चाहत/i;
export const isDistress=(text:string)=>patterns.test(text.replace(/’/g,"'"));
