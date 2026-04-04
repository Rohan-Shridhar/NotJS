const App = () => {
    const [state, setState] = React.useState('input'); // input | analyzing | result-js | result-notjs
    const [code, setCode] = React.useState('');
    const [now, setNow] = React.useState(new Date());

    React.useEffect(() => {
        const id = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(id);
    }, []);

    const handleAnalyze = () => {
        setState('analyzing');
    };

    const computeScore = (src) => {
        if (!src || !src.trim()) return -100; // empty => not-js
        let score = 0;

        // 1pt keywords/syntax
        const onePt = [
            'const','let','var','function','=>','async','await','typeof','undefined','null','NaN','this','new','class','import','export','require','module.exports','prototype','Promise','callback'
        ];
        onePt.forEach(tok => {
            try{
                const re = tok.includes('=>') || tok.includes('.') || tok.includes('module') ? new RegExp(escapeRegExp(tok),'g') : new RegExp('\\b' + escapeRegExp(tok) + '\\b','g');
                if (re.test(src)) score += 1;
            } catch(e){}
        });

        // 2pt built-in APIs
        const twoPt = [
            'console.log','console.error','document\\.','window\\.','fetch\\(','setTimeout','setInterval','addEventListener','JSON.parse','JSON.stringify','localStorage','Array.from','Object.keys','Math\\.','Date\\.'
        ];
        twoPt.forEach(s => { if (new RegExp(s,'g').test(src)) score += 2; });

        // 2pt syntax patterns
        const patterns = [
            /\w+\s*=>\s*/g, // arrow
            /`[^`]*`/g, // template
            /(?:const|let)\s*\{?\s*/g, // destructuring (approx)
            /\.\.\.\w+/g, // spread
            /\?\./g, // optional chaining
            /\?\s*[^:\n]+\s*:/g // ternary
        ];
        patterns.forEach(re => { if (re.test(src)) score += 2; });

        // anti-patterns deduct 3
        const anti = [
            /\bdef\s+\w+\s*:/g, /\bprint\s*\(/g, /\belif\b/g, /\bimport\s+numpy\b/g, /\bimport\s+pandas\b/g, /:\s*\n/g,
            /public\s+static/g, /System\.out/g, /\bvoid\s+main\b/g, /#include\b/g, /\bcout\b/g,
            /<\?php/g, /\becho\b/g, /\$\w+/g,
            /\bputs\b/g, /\bend\b/g,
            /fn\s+main\b/g, /println!\b/g, /let\s+mut\b/g
        ];
        anti.forEach(re => { if (re.test(src)) score -= 3; });

        return score;
    };

    // utility to escape string for RegExp
    const escapeRegExp = (string) => {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    };

    const handleComplete = () => {
        const s = computeScore(code || '');
        if (s >= 3) setState('result-js');
        else setState('result-notjs');
    };

    const reset = () => {
        setCode('');
        setState('input');
    };

    let content = null;
    if (state === 'input') {
        content = (
            <InputScreen
                value={code}
                onChange={(e)=> setCode(e.target.value)}
                onAnalyze={handleAnalyze}
            />
        );
    } else if (state === 'analyzing') {
        content = (
            <AnalyzingScreen onComplete={handleComplete} code={code} />
        );
    } else if (state === 'result-js') {
        content = (
            <SuccessScreen onReset={reset} />
        );
    } else if (state === 'result-notjs') {
        content = (
            <ErrorScreen onReset={reset} />
        );
    }

    return (
        <div className="app">
            <div className="status-bar">
                <div className="status-left">notjs@analyzer:~$</div>
                <div className="status-right">{now.toLocaleString()}</div>
            </div>

            <div className="terminal">
                <Header />
                <Body>{content}</Body>
            </div>

            <div className="app-footer">Built with bias. Powered by JavaScript supremacy.</div>
        </div>
    );
}