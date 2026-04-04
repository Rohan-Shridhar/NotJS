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

    const handleComplete = () => {
        // detection: check for exact substring 'console.log'
        if (code.includes('console.log')) {
            setState('result-js');
        } else {
            setState('result-notjs');
        }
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