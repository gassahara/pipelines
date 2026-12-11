function buildtheoriesdebug(block, leafast, deps) {
    if (!block || !Array.isArray(block.theories)) {
        return {
            schema: 'theoriesdebug.v1',
            error: 'invalid-theory-block',
            received_type: typeof block
        };
    }
    var leaf_count = Array.isArray(leafast) ? leafast.length : 0;

    function summarize_leaf() {
        if (!Array.isArray(leafast) || leafast.length === 0) {
            return { length: 0, first_node_kind: null, first_tag: null, first_text_preview: null };
        }
        var first = leafast[0];
        var kind = 'unknown';
        if (first && typeof first.tag === 'string') kind = 'element';
        else if (first && typeof first.text === 'string') kind = 'text';
        var tag = (kind === 'element') ? first.tag : null;
        var text = null;
        if (kind === 'text' && typeof first.text === 'string') {
            var t = first.text;
            text = t.length > 80 ? t.slice(0, 80) + '\u2026' : t;
        }
        return { length: leaf_count, first_node_kind: kind, first_tag: tag, first_text_preview: text };
    }

    function evalwitness(w, idx) {
        var entry = {
            index: idx,
            name: (w && typeof w.name === 'string') ? w.name : 'unknown',
            weight: (w && typeof w.weight === 'number') ? w.weight : 0,
            fired: false, threw: false, error_message: null
        };
        if (!w || !w.theoryfunction || typeof w.theoryfunction.fn !== 'function') {
            entry.threw = true;
            entry.error_message = 'witness fn not callable';
            return entry;
        }
        try {
            entry.fired = !!w.theoryfunction.fn(leafast, deps);
        } catch (e) {
            entry.threw = true;
            entry.error_message = (e && e.message) ? e.message : String(e);
        }
        return entry;
    }

    function evaltheory(t, idx) {
        var wits = (t && Array.isArray(t.witnesses)) ? t.witnesses : [];
        var wentries = wits.map(evalwitness);
        var score = wentries.reduce(function (acc, w) {
            return acc + (w.fired ? w.weight : 0);
        }, 0);
        return {
            index: idx,
            theoryid: (t && typeof t.theoryid === 'string') ? t.theoryid : 'unknown',
            score: score,
            is_winner: false,
            witness_count: wentries.length,
            witnesses: wentries,
            extractor_ran: false,
            extractor_result_type: 'undefined',
            extractor_result_length: null,
            extractor_result_sample: null,
            extractor_error_message: null
        };
    }

    var tentries = block.theories.map(evaltheory);

    var winner_idx = null;
    tentries.forEach(function (te, i) {
        if (winner_idx === null) { winner_idx = i; return; }
        if (te.score > tentries[winner_idx].score) { winner_idx = i; }
    });

    var winner_names = [];
    var winner_summary = null;

    if (winner_idx !== null) {
        tentries[winner_idx].is_winner = true;
        var wt = block.theories[winner_idx];
        if (wt && wt.extractor && typeof wt.extractor.fn === 'function') {
            try {
                var names = wt.extractor.fn(leafast, deps);
                tentries[winner_idx].extractor_ran = true;
                tentries[winner_idx].extractor_result_type = Array.isArray(names) ? 'array' : typeof names;
                if (Array.isArray(names)) {
                    tentries[winner_idx].extractor_result_length = names.length;
                    tentries[winner_idx].extractor_result_sample = names.slice(0, 3);
                    winner_names = names;
                }
            } catch (e) {
                tentries[winner_idx].extractor_ran = true;
                tentries[winner_idx].extractor_error_message =
                    (e && e.message) ? e.message : String(e);
            }
        }
        winner_summary = {
            theoryid: tentries[winner_idx].theoryid,
            score: tentries[winner_idx].score,
            names_count: (tentries[winner_idx].extractor_result_length !== null)
                ? tentries[winner_idx].extractor_result_length
                : 0
        };
    }

    var totals = tentries.reduce(function (acc, te) {
        return {
            theories_evaluated: acc.theories_evaluated + 1,
            witnesses_evaluated: acc.witnesses_evaluated + te.witnesses.length,
            witnesses_fired: acc.witnesses_fired + te.witnesses.filter(function (w) { return w.fired; }).length
        };
    }, { theories_evaluated: 0, witnesses_evaluated: 0, witnesses_fired: 0 });

    return {
        schema: 'theoriesdebug.v1',
        leafinput_count: leaf_count,
        leafinput_summary: summarize_leaf(),
        theories: tentries,
        winner: winner_summary,
        winner_names_verbatim: winner_names,
        totals: totals
    };
}













function removenodefromast(ast, node) {
    if (!Array.isArray(ast)) return ast;
    if (!node || typeof node !== 'object') return ast;
    var out = [];
    function step(i) {
        if (i >= ast.length) return out;
        var n = ast[i];
        if (n === node) return step(i + 1);
        if (n && typeof n.tag === 'string' && Array.isArray(n.children)) {
            var newchildren = removenodefromast(n.children, node);
            var changed = newchildren.length !== n.children.length;
            if (!changed) {
                var j = 0;
                function cmp() {
                    if (changed || j >= newchildren.length) return;
                    if (newchildren[j] !== n.children[j]) { changed = true; return; }
                    j = j + 1;
                    cmp();
                }
                cmp();
            }
            if (changed) {
                out.push({ tag: n.tag, children: newchildren });
            } else {
                out.push(n);
            }
        } else {
            out.push(n);
        }
        return step(i + 1);
    }
    return step(0);
}




function countnodes(ast) {
    if (!Array.isArray(ast)) return 0;
    function step(i, count) {
        if (i >= ast.length) return count;
        var n = ast[i];
        var next = count + 1;
        if (n && typeof n.tag === 'string' && Array.isArray(n.children)) {
            next = next + countnodes(n.children);
        }
        return step(i + 1, next);
    }
    return step(0, 0);
}







function runregionfixpoint(theories, initial_ast, deps) {
    if (!Array.isArray(initial_ast)) {
        return { regions: [], iterations: 0, iteration_trace: [] };
    }
    var max_iterations = countnodes(initial_ast) + 1;
    var accumulator = [];
    var iteration_trace = [];
    var current = initial_ast;
    var iteration = 0;
    function loop() {
        if (iteration >= max_iterations) return;
        var rr = runtheories(theories, current, deps);
        if (!rr || rr.score === 0) {
            iteration_trace.push({ iteration: iteration, theoryid: null, score: 0, region_count: 0 });
            iteration = iteration + 1;
            return;
        }
        if (!Array.isArray(rr.names) || rr.names.length === 0) {
            iteration_trace.push({ iteration: iteration, theoryid: rr.theoryname, score: rr.score, region_count: 0 });
            iteration = iteration + 1;
            return;
        }
        var region = rr.names[0];
        if (!region || typeof region !== 'object' ||
            (typeof region.tag !== 'string' && typeof region.text !== 'string')) {
            iteration_trace.push({ iteration: iteration, theoryid: rr.theoryname, score: rr.score, region_count: 0, invalid_region: true });
            iteration = iteration + 1;
            return;
        }
        accumulator.push(region);
        iteration_trace.push({ iteration: iteration, theoryid: rr.theoryname, score: rr.score, region_count: 1 });
        current = removenodefromast(current, region);
        if (countnodes(current) === 0) { iteration = iteration + 1; return; }
        iteration = iteration + 1;
        loop();
    }
    loop();
    return { regions: accumulator, iterations: iteration, iteration_trace: iteration_trace };
}






function runnamefixpoint(theories, leaf_value, deps) {
    var regions = [];
    if (Array.isArray(leaf_value)) {
        if (leaf_value.length === 0) { regions = []; }
        else if (Array.isArray(leaf_value[0])) { regions = leaf_value; }
        else { regions = [leaf_value]; }
    }
    var all_names = [];
    var all_seen = {};
    var total_iterations = 0;
    var iteration_trace = [];
    function process_region(region, region_idx) {
        var max_iterations = countnodes(region) + 1;
        var current = region;
        var iteration = 0;
        function loop() {
            if (iteration >= max_iterations) return;
            if (typeof THEORYCONSUMECHANNEL !== 'undefined' && THEORYCONSUMECHANNEL) {
                THEORYCONSUMECHANNEL.active = true;
                THEORYCONSUMECHANNEL.consumed = null;
            }
            var rr = runtheories(theories, current, deps);
            if (typeof THEORYCONSUMECHANNEL !== 'undefined' && THEORYCONSUMECHANNEL) {
                THEORYCONSUMECHANNEL.active = false;
            }
            if (!rr || rr.score === 0) {
                iteration_trace.push({ region: region_idx, iteration: iteration, theoryid: null, score: 0, names_count: 0, consumed_count: 0 });
                iteration = iteration + 1;
                return;
            }
            if (!Array.isArray(rr.names) || rr.names.length === 0) {
                iteration_trace.push({ region: region_idx, iteration: iteration, theoryid: rr.theoryname, score: rr.score, names_count: 0, consumed_count: 0 });
                iteration = iteration + 1;
                return;
            }
            var valid_names = rr.names.filter(function (n) { return typeof n === 'string'; });
            if (valid_names.length === 0) {
                iteration_trace.push({ region: region_idx, iteration: iteration, theoryid: rr.theoryname, score: rr.score, names_count: 0, consumed_count: 0 });
                iteration = iteration + 1;
                return;
            }
            var consumed = null;
            if (typeof THEORYCONSUMECHANNEL !== 'undefined' && THEORYCONSUMECHANNEL && Array.isArray(THEORYCONSUMECHANNEL.consumed)) {
                consumed = THEORYCONSUMECHANNEL.consumed;
            }
            if (!consumed || consumed.length === 0) {
                iteration_trace.push({ region: region_idx, iteration: iteration, theoryid: rr.theoryname, score: rr.score, names_count: valid_names.length, consumed_count: 0 });
                iteration = iteration + 1;
                return;
            }
            valid_names.forEach(function (name) {
                if (all_seen[name] !== true) {
                    all_seen[name] = true;
                    all_names.push(name);
                }
            });
            iteration_trace.push({ region: region_idx, iteration: iteration, theoryid: rr.theoryname, score: rr.score, names_count: valid_names.length, consumed_count: consumed.length });
            var next_current = current;
            consumed.forEach(function (node) { next_current = removenodefromast(next_current, node); });
            current = next_current;
            if (countnodes(current) === 0) { iteration = iteration + 1; return; }
            iteration = iteration + 1;
            loop();
        }
        loop();
        total_iterations = total_iterations + iteration;
    }
    function step(i) {
        if (i >= regions.length) return;
        process_region(regions[i], i);
        return step(i + 1);
    }
    step(0);
    return { names: all_names, iterations: total_iterations, iteration_trace: iteration_trace };
}





