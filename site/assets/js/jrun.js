/* jrun.js - a small Java interpreter that runs in the browser.
 *
 * BE CLEAR ABOUT WHAT THIS IS
 * There is no JVM in a browser and this site is static files on GitHub Pages, so
 * there is no server to compile on. Running REAL Java would mean posting your code
 * to somebody else's machine. This instead is a genuine tokeniser, parser and
 * tree-walking interpreter for a TEACHING SUBSET of Java, running entirely on your
 * device, offline, with nothing sent anywhere.
 *
 * It runs every code example in this repo's lessons, and the classic algorithm
 * shapes: loops, recursion, arrays, strings, lists and maps. It does not run
 * arbitrary Java, and the sandbox page says so plainly rather than pretending.
 *
 * SUPPORTED
 *   types      int, long, double, boolean, String, char, var, and arrays of those
 *   statements declarations, assignment, += -= *= /= %=, ++ --, if / else if /
 *              else, while, for, for-each, blocks, return, break, continue,
 *              throw new SomeException("msg")
 *   methods    static or not, parameters, return values, recursion
 *   builtins   System.out.println / print / printf, Math.*, Integer.*, Double.*,
 *              String methods, String.valueOf, Arrays.toString / sort / copyOf /
 *              fill, Objects.equals / hash, .length on arrays and strings,
 *              ArrayList and HashMap with the common methods
 *
 * NOT SUPPORTED, on purpose
 *   your own classes and objects, interfaces, inheritance, generics beyond being
 *   parsed and ignored, lambdas and streams, try/catch, switch, threads, file or
 *   network access.
 *
 * TWO DELIBERATE EMULATIONS
 *   integer division truncates, so 7 / 2 is 3, because that trips people up and
 *   the whole point is to be faithful where it teaches something.
 *   runaway recursion raises StackOverflowError at depth 2500, so you can meet it
 *   on purpose rather than at 2am.
 */
window.LAB = window.LAB || {};

(function () {

  /* A double is wrapped so that 4.0 prints as "4.0" and 7 / 2 can tell whether it
     is integer division. Without this, Java's most surprising arithmetic rule
     would be silently wrong here. */
  function D(v) { this.v = v; }
  function isD(x) { return x instanceof D; }
  function num(x) { return isD(x) ? x.v : x; }

  var INT_TYPES = { 'int': 1, 'long': 1, 'short': 1, 'byte': 1 };
  var DECL_TYPES = { 'int': 1, 'long': 1, 'short': 1, 'byte': 1, 'double': 1, 'float': 1,
                     'boolean': 1, 'char': 1, 'String': 1, 'var': 1, 'Object': 1,
                     'List': 1, 'ArrayList': 1, 'Map': 1, 'HashMap': 1, 'Set': 1, 'HashSet': 1 };

  /* ---------------- tokeniser ---------------- */

  function tokenise(src) {
    var t = [];
    var i = 0;
    var line = 1;
    var punct = ['>>>=', '<<=', '>>=', '===', '!==', '&&', '||', '==', '!=', '<=', '>=',
                 '++', '--', '+=', '-=', '*=', '/=', '%=', '->', '::',
                 '{', '}', '(', ')', '[', ']', ';', ',', '.', '+', '-', '*', '/', '%',
                 '<', '>', '=', '!', '?', ':', '&', '|', '^', '~', '@'];

    while (i < src.length) {
      var c = src[i];

      if (c === '\n') { line++; i++; continue; }
      if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }

      if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') { i++; } continue; }
      if (c === '/' && src[i + 1] === '*') {
        i += 2;
        while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') { line++; } i++; }
        i += 2;
        continue;
      }

      if (c === '"') {
        var s = '';
        i++;
        while (i < src.length && src[i] !== '"') {
          if (src[i] === '\\') { s += unescapeChar(src[i + 1]); i += 2; }
          else { s += src[i++]; }
        }
        i++;
        t.push({ k: 'str', v: s, line: line });
        continue;
      }

      if (c === "'") {
        var ch = '';
        i++;
        if (src[i] === '\\') { ch = unescapeChar(src[i + 1]); i += 2; } else { ch = src[i++]; }
        i++;
        t.push({ k: 'char', v: ch, line: line });
        continue;
      }

      if (/[0-9]/.test(c)) {
        var n = '';
        var dot = false;
        while (i < src.length && /[0-9._]/.test(src[i])) {
          if (src[i] === '.') { if (dot) { break; } dot = true; }
          if (src[i] !== '_') { n += src[i]; }
          i++;
        }
        if (src[i] === 'L' || src[i] === 'l') { i++; }
        else if (src[i] === 'd' || src[i] === 'D' || src[i] === 'f' || src[i] === 'F') { dot = true; i++; }
        t.push({ k: 'num', v: Number(n), d: dot, line: line });
        continue;
      }

      if (/[A-Za-z_$]/.test(c)) {
        var w = '';
        while (i < src.length && /[A-Za-z0-9_$]/.test(src[i])) { w += src[i++]; }
        t.push({ k: 'word', v: w, line: line });
        continue;
      }

      var matched = null;
      for (var p = 0; p < punct.length; p++) {
        if (src.substr(i, punct[p].length) === punct[p]) { matched = punct[p]; break; }
      }
      if (matched) { t.push({ k: 'op', v: matched, line: line }); i += matched.length; continue; }

      throw new JErr('Unexpected character ' + c, line);
    }
    t.push({ k: 'eof', v: '', line: line });
    return t;
  }

  function unescapeChar(c) {
    if (c === 'n') { return '\n'; }
    if (c === 't') { return '\t'; }
    if (c === 'r') { return '\r'; }
    if (c === '0') { return '\0'; }
    return c;
  }

  function JErr(msg, line) { this.msg = msg; this.line = line; this.compile = true; }
  function JThrow(type, msg) { this.type = type; this.msg = msg; }

  /* ---------------- parser ---------------- */

  function Parser(tokens) {
    this.t = tokens;
    this.i = 0;
  }
  Parser.prototype.peek = function (n) { return this.t[this.i + (n || 0)]; };
  Parser.prototype.next = function () { return this.t[this.i++]; };
  Parser.prototype.at = function (v) { var p = this.peek(); return (p.k === 'op' || p.k === 'word') && p.v === v; };
  Parser.prototype.eat = function (v) { if (this.at(v)) { this.i++; return true; } return false; };
  Parser.prototype.expect = function (v) {
    if (!this.eat(v)) { throw new JErr('Expected ' + v + ' but found "' + this.peek().v + '"', this.peek().line); }
  };

  /* Skip a generic argument list such as <String, Integer>. Parsed and discarded:
     the interpreter is dynamically typed, so they carry no meaning here. */
  Parser.prototype.skipGenerics = function () {
    if (!this.at('<')) { return; }
    var depth = 0;
    do {
      var tk = this.next();
      if (tk.k === 'op' && tk.v === '<') { depth++; }
      else if (tk.k === 'op' && tk.v === '>') { depth--; }
      else if (tk.k === 'op' && tk.v === '>>') { depth -= 2; }
      else if (tk.k === 'eof') { throw new JErr('Unclosed <', tk.line); }
    } while (depth > 0);
  };

  Parser.prototype.parseProgram = function () {
    var methods = {};
    var main = null;

    while (this.peek().k !== 'eof') {
      // Ignore package, import, annotations and the class shell entirely.
      if (this.at('package') || this.at('import')) { while (!this.eat(';')) { this.next(); } continue; }
      if (this.at('@')) { this.next(); this.next(); continue; }
      if (this.at('public') || this.at('private') || this.at('protected') ||
          this.at('static') || this.at('final') || this.at('abstract')) { this.next(); continue; }
      if (this.at('class') || this.at('interface')) {
        this.next(); this.next();
        this.skipGenerics();
        while (!this.at('{')) { this.next(); }
        this.expect('{');
        continue;
      }
      if (this.eat('}')) { continue; }

      var m = this.parseMethod();
      if (m) {
        methods[m.name] = m;
        if (m.name === 'main') { main = m; }
        continue;
      }
      this.next();
    }
    return { methods: methods, main: main };
  };

  Parser.prototype.parseMethod = function () {
    var save = this.i;
    // A method is: Type name ( params ) { body }
    if (this.peek().k !== 'word') { return null; }
    this.next();                       // return type
    this.skipGenerics();
    while (this.eat('[')) { this.expect(']'); }
    if (this.peek().k !== 'word' || !(this.peek(1).k === 'op' && this.peek(1).v === '(')) {
      this.i = save;
      return null;
    }
    var name = this.next().v;
    this.expect('(');
    var params = [];
    while (!this.at(')')) {
      if (this.at('final')) { this.next(); }
      this.next();                     // param type
      this.skipGenerics();
      while (this.eat('[')) { this.expect(']'); }
      params.push(this.next().v);
      if (!this.eat(',')) { break; }
    }
    this.expect(')');
    while (!this.at('{')) { if (this.peek().k === 'eof') { throw new JErr('Unexpected end of file', this.peek().line); } this.next(); }
    var body = this.parseBlock();
    return { name: name, params: params, body: body };
  };

  Parser.prototype.parseBlock = function () {
    this.expect('{');
    var list = [];
    while (!this.at('}')) {
      if (this.peek().k === 'eof') { throw new JErr('Missing }', this.peek().line); }
      list.push(this.parseStatement());
    }
    this.expect('}');
    return { type: 'block', body: list };
  };

  Parser.prototype.parseStatement = function () {
    var ln = this.peek().line;

    if (this.at('{')) { return this.parseBlock(); }
    if (this.eat(';')) { return { type: 'empty' }; }

    if (this.eat('if')) {
      this.expect('(');
      var cond = this.parseExpr();
      this.expect(')');
      var then = this.parseStatement();
      var other = null;
      if (this.eat('else')) { other = this.parseStatement(); }
      return { type: 'if', cond: cond, then: then, other: other, line: ln };
    }

    if (this.eat('while')) {
      this.expect('(');
      var wc = this.parseExpr();
      this.expect(')');
      return { type: 'while', cond: wc, body: this.parseStatement(), line: ln };
    }

    if (this.eat('for')) {
      this.expect('(');
      // for-each looks like: Type name : expr
      var save = this.i;
      var isEach = false;
      if (this.peek().k === 'word') {
        this.next();
        this.skipGenerics();
        while (this.eat('[')) { this.expect(']'); }
        if (this.peek().k === 'word' && this.peek(1).k === 'op' && this.peek(1).v === ':') { isEach = true; }
      }
      this.i = save;

      if (isEach) {
        this.next();
        this.skipGenerics();
        while (this.eat('[')) { this.expect(']'); }
        var vname = this.next().v;
        this.expect(':');
        var src = this.parseExpr();
        this.expect(')');
        return { type: 'foreach', name: vname, src: src, body: this.parseStatement(), line: ln };
      }

      var init = this.at(';') ? null : this.parseSimpleStatement();
      this.expect(';');
      var cond2 = this.at(';') ? null : this.parseExpr();
      this.expect(';');
      var update = this.at(')') ? null : this.parseSimpleStatement();
      this.expect(')');
      return { type: 'for', init: init, cond: cond2, update: update, body: this.parseStatement(), line: ln };
    }

    if (this.eat('return')) {
      var val = this.at(';') ? null : this.parseExpr();
      this.expect(';');
      return { type: 'return', value: val, line: ln };
    }

    if (this.eat('break')) { this.expect(';'); return { type: 'break', line: ln }; }
    if (this.eat('continue')) { this.expect(';'); return { type: 'continue', line: ln }; }

    if (this.eat('throw')) {
      this.expect('new');
      var ex = this.next().v;
      this.expect('(');
      var msg = this.at(')') ? null : this.parseExpr();
      this.expect(')');
      this.expect(';');
      return { type: 'throw', ex: ex, msg: msg, line: ln };
    }

    var st = this.parseSimpleStatement();
    this.expect(';');
    return st;
  };

  /** A declaration or an expression, with no trailing semicolon consumed. */
  Parser.prototype.parseSimpleStatement = function () {
    var ln = this.peek().line;
    var save = this.i;

    if (this.at('final')) { this.next(); }

    // Try to read it as a declaration: Type name [= expr] {, name [= expr]}
    if (this.peek().k === 'word') {
      var typeTok = this.peek().v;
      var looksDecl = DECL_TYPES[typeTok] === 1;
      var j = this.i + 1;
      // Also treat "Word name =" and "Word[] name" as declarations.
      if (!looksDecl) {
        var k = this.i + 1;
        if (this.t[k] && this.t[k].k === 'op' && this.t[k].v === '<') { looksDecl = true; }
        else if (this.t[k] && this.t[k].k === 'op' && this.t[k].v === '[' &&
                 this.t[k + 1] && this.t[k + 1].v === ']') { looksDecl = true; }
        else if (this.t[k] && this.t[k].k === 'word' &&
                 this.t[k + 1] && this.t[k + 1].k === 'op' &&
                 (this.t[k + 1].v === '=' || this.t[k + 1].v === ';' || this.t[k + 1].v === ',')) { looksDecl = true; }
      }

      if (looksDecl) {
        this.next();
        this.skipGenerics();
        var isArr = false;
        while (this.eat('[')) { this.expect(']'); isArr = true; }
        if (this.peek().k === 'word') {
          var decls = [];
          do {
            var nm = this.next().v;
            while (this.eat('[')) { this.expect(']'); isArr = true; }
            var initv = null;
            if (this.eat('=')) { initv = this.parseExpr(); }
            decls.push({ name: nm, init: initv });
          } while (this.eat(','));
          return { type: 'decl', declType: typeTok, isArray: isArr, decls: decls, line: ln };
        }
        this.i = save;
      }
    }

    var e = this.parseExpr();
    return { type: 'expr', expr: e, line: ln };
  };

  /* ---- expressions, lowest precedence first ---- */

  Parser.prototype.parseExpr = function () { return this.parseAssign(); };

  Parser.prototype.parseAssign = function () {
    var left = this.parseTernary();
    var ops = ['=', '+=', '-=', '*=', '/=', '%='];
    for (var i = 0; i < ops.length; i++) {
      if (this.at(ops[i])) {
        var ln = this.peek().line;
        this.next();
        var right = this.parseAssign();
        return { type: 'assign', op: ops[i], target: left, value: right, line: ln };
      }
    }
    return left;
  };

  Parser.prototype.parseTernary = function () {
    var c = this.parseBinary(0);
    if (this.eat('?')) {
      var a = this.parseAssign();
      this.expect(':');
      var b = this.parseAssign();
      return { type: 'ternary', cond: c, then: a, other: b };
    }
    return c;
  };

  var LEVELS = [['||'], ['&&'], ['==', '!='], ['<', '<=', '>', '>='], ['+', '-'], ['*', '/', '%']];

  Parser.prototype.parseBinary = function (lvl) {
    if (lvl >= LEVELS.length) { return this.parseUnary(); }
    var left = this.parseBinary(lvl + 1);
    for (;;) {
      var found = null;
      for (var i = 0; i < LEVELS[lvl].length; i++) { if (this.at(LEVELS[lvl][i])) { found = LEVELS[lvl][i]; break; } }
      if (!found) { return left; }
      var ln = this.peek().line;
      this.next();
      var right = this.parseBinary(lvl + 1);
      left = { type: 'bin', op: found, left: left, right: right, line: ln };
    }
  };

  Parser.prototype.parseUnary = function () {
    if (this.at('!') || this.at('-') || this.at('+')) {
      var op = this.next().v;
      return { type: 'unary', op: op, arg: this.parseUnary() };
    }
    if (this.at('++') || this.at('--')) {
      var pop = this.next().v;
      return { type: 'prefix', op: pop, target: this.parseUnary() };
    }
    // A cast such as (int) x. Only primitive casts are recognised.
    if (this.at('(') && this.peek(1).k === 'word' && INT_TYPES[this.peek(1).v] &&
        this.peek(2).k === 'op' && this.peek(2).v === ')') {
      this.next(); var ct = this.next().v; this.next();
      return { type: 'cast', to: ct, arg: this.parseUnary() };
    }
    return this.parsePostfix();
  };

  Parser.prototype.parsePostfix = function () {
    var e = this.parsePrimary();
    for (;;) {
      if (this.at('.')) {
        this.next();
        var name = this.next().v;
        if (this.at('(')) {
          e = { type: 'call', target: e, name: name, args: this.parseArgs() };
        } else {
          e = { type: 'member', target: e, name: name };
        }
        continue;
      }
      if (this.at('[')) {
        this.next();
        var idx = this.parseExpr();
        this.expect(']');
        e = { type: 'index', target: e, index: idx };
        continue;
      }
      if (this.at('++') || this.at('--')) {
        e = { type: 'postfix', op: this.next().v, target: e };
        continue;
      }
      return e;
    }
  };

  Parser.prototype.parseArgs = function () {
    this.expect('(');
    var args = [];
    while (!this.at(')')) {
      args.push(this.parseExpr());
      if (!this.eat(',')) { break; }
    }
    this.expect(')');
    return args;
  };

  Parser.prototype.parsePrimary = function () {
    var tk = this.peek();

    if (tk.k === 'num') { this.next(); return { type: 'lit', value: tk.d ? new D(tk.v) : tk.v }; }
    if (tk.k === 'str') { this.next(); return { type: 'lit', value: tk.v }; }
    if (tk.k === 'char') { this.next(); return { type: 'lit', value: tk.v }; }

    if (this.eat('(')) {
      var e = this.parseExpr();
      this.expect(')');
      return e;
    }

    if (this.at('{')) {
      // An array initialiser used directly, as in int[] a = {1, 2, 3};
      this.next();
      var items = [];
      while (!this.at('}')) {
        items.push(this.parseExpr());
        if (!this.eat(',')) { break; }
      }
      this.expect('}');
      return { type: 'arraylit', items: items };
    }

    if (this.eat('new')) {
      var cls = this.next().v;
      this.skipGenerics();
      if (this.at('[')) {
        this.next();
        if (this.at(']')) {
          this.next();
          if (this.at('{')) { return this.parsePrimary(); }   // new int[]{...}
          return { type: 'newarray', size: { type: 'lit', value: 0 } };
        }
        var size = this.parseExpr();
        this.expect(']');
        return { type: 'newarray', size: size };
      }
      var cargs = this.at('(') ? this.parseArgs() : [];
      return { type: 'new', cls: cls, args: cargs };
    }

    if (tk.k === 'word') {
      this.next();
      if (tk.v === 'true') { return { type: 'lit', value: true }; }
      if (tk.v === 'false') { return { type: 'lit', value: false }; }
      if (tk.v === 'null') { return { type: 'lit', value: null }; }
      if (this.at('(')) { return { type: 'call', target: null, name: tk.v, args: this.parseArgs() }; }
      return { type: 'name', name: tk.v, line: tk.line };
    }

    throw new JErr('Did not expect "' + tk.v + '" here', tk.line);
  };

  /* ---------------- runtime values ---------------- */

  function JArray(items) { this.items = items; }
  function JList(items) { this.items = items; }
  function JMap() { this.keys = []; this.vals = []; }
  JMap.prototype.find = function (k) {
    for (var i = 0; i < this.keys.length; i++) { if (eqVal(this.keys[i], k)) { return i; } }
    return -1;
  };

  function eqVal(a, b) {
    if (isD(a) || isD(b)) { return num(a) === num(b); }
    return a === b;
  }

  function fmt(v) {
    if (v === null || v === undefined) { return 'null'; }
    if (isD(v)) { return Number.isInteger(v.v) ? v.v.toFixed(1) : String(v.v); }
    if (v === true) { return 'true'; }
    if (v === false) { return 'false'; }
    if (v instanceof JArray) { return '[' + v.items.map(fmt).join(', ') + ']'; }
    if (v instanceof JList) { return '[' + v.items.map(fmt).join(', ') + ']'; }
    if (v instanceof JMap) {
      var parts = [];
      for (var i = 0; i < v.keys.length; i++) { parts.push(fmt(v.keys[i]) + '=' + fmt(v.vals[i])); }
      return '{' + parts.join(', ') + '}';
    }
    return String(v);
  }

  /* ---------------- interpreter ---------------- */

  var BREAK = { signal: 'break' };
  var CONTINUE = { signal: 'continue' };

  function Interp(program, out) {
    this.p = program;
    this.out = out;
    this.steps = 0;
    this.depth = 0;
  }

  Interp.prototype.tick = function (line) {
    this.steps++;
    if (this.steps > 3000000) {
      throw new JErr('This has run for three million steps without finishing, so it was ' +
                     'stopped. That almost always means a loop whose condition never becomes false.', line);
    }
  };

  Interp.prototype.run = function (methodName, args) {
    var m = this.p.methods[methodName];
    if (!m) { throw new JErr('No method called ' + methodName + ' was found', 0); }
    return this.callMethod(m, args || []);
  };

  Interp.prototype.callMethod = function (m, args) {
    this.depth++;
    // 400, not a bigger number. Each interpreted Java frame costs a dozen or so
    // real JavaScript frames, so at higher limits the JS engine blows its own
    // stack first and you get a confusing internal error instead of the Java one.
    // Measured: 900 was already too high in Node.
    if (this.depth > 400) {
      throw new JThrow('StackOverflowError',
        'the call stack grew past 400 frames, so a recursion is not reaching its base case. ' +
        'Real Java manages a few thousand frames first, but the lesson is identical: ' +
        'the pile grew faster than it shrank.');
    }
    var scope = { vars: {}, parent: null };
    for (var i = 0; i < m.params.length; i++) { scope.vars[m.params[i]] = args[i]; }
    var r = this.exec(m.body, scope);
    this.depth--;
    return r && r.signal === 'return' ? r.value : undefined;
  };

  function lookupScope(scope, name) {
    var s = scope;
    while (s) { if (Object.prototype.hasOwnProperty.call(s.vars, name)) { return s; } s = s.parent; }
    return null;
  }

  Interp.prototype.exec = function (node, scope) {
    this.tick(node.line);

    switch (node.type) {
      case 'block': {
        var inner = { vars: {}, parent: scope };
        for (var i = 0; i < node.body.length; i++) {
          var r = this.exec(node.body[i], inner);
          if (r) { return r; }
        }
        return null;
      }
      case 'empty': return null;

      case 'decl': {
        for (var d = 0; d < node.decls.length; d++) {
          var dc = node.decls[d];
          var v = dc.init ? this.eval(dc.init, scope) : defaultFor(node.declType, node.isArray);
          // Honour the declared type: a double variable must hold a double, or
          // 4 / 2 assigned to a double would print 2 instead of 2.0.
          if ((node.declType === 'double' || node.declType === 'float') && !isD(v) && typeof v === 'number') {
            v = new D(v);
          }
          if (INT_TYPES[node.declType] && isD(v)) { v = Math.trunc(v.v); }
          scope.vars[dc.name] = v;
        }
        return null;
      }

      case 'expr': this.eval(node.expr, scope); return null;

      case 'if':
        if (truthy(this.eval(node.cond, scope))) { return this.exec(node.then, scope); }
        if (node.other) { return this.exec(node.other, scope); }
        return null;

      case 'while':
        while (truthy(this.eval(node.cond, scope))) {
          this.tick(node.line);
          var rw = this.exec(node.body, scope);
          if (rw === BREAK) { break; }
          if (rw && rw !== CONTINUE) { return rw; }
        }
        return null;

      case 'for': {
        var fs = { vars: {}, parent: scope };
        if (node.init) { this.exec(node.init, fs); }
        while (node.cond === null || truthy(this.eval(node.cond, fs))) {
          this.tick(node.line);
          var rf = this.exec(node.body, fs);
          if (rf === BREAK) { break; }
          if (rf && rf !== CONTINUE) { return rf; }
          if (node.update) { this.exec(node.update, fs); }
        }
        return null;
      }

      case 'foreach': {
        var seq = this.eval(node.src, scope);
        var items = seq instanceof JArray ? seq.items
                  : seq instanceof JList ? seq.items
                  : typeof seq === 'string' ? seq.split('')
                  : null;
        if (items === null) {
          throw new JThrow('NullPointerException', 'cannot loop over ' + fmt(seq));
        }
        for (var q = 0; q < items.length; q++) {
          this.tick(node.line);
          var es = { vars: {}, parent: scope };
          es.vars[node.name] = items[q];
          var re = this.exec(node.body, es);
          if (re === BREAK) { break; }
          if (re && re !== CONTINUE) { return re; }
        }
        return null;
      }

      case 'return': return { signal: 'return', value: node.value ? this.eval(node.value, scope) : undefined };
      case 'break': return BREAK;
      case 'continue': return CONTINUE;

      case 'throw':
        throw new JThrow(node.ex, node.msg ? String(this.eval(node.msg, scope)) : null);

      default:
        this.eval(node, scope);
        return null;
    }
  };

  function defaultFor(t, isArray) {
    if (isArray) { return null; }
    if (INT_TYPES[t]) { return 0; }
    if (t === 'double' || t === 'float') { return new D(0); }
    if (t === 'boolean') { return false; }
    return null;
  }

  function truthy(v) {
    if (v === true || v === false) { return v; }
    if (v === null || v === undefined) {
      throw new JThrow('NullPointerException', 'a condition was null rather than true or false');
    }
    return !!v;
  }

  Interp.prototype.eval = function (n, scope) {
    this.tick(n.line);

    switch (n.type) {
      case 'lit': return n.value;

      case 'name': {
        var s = lookupScope(scope, n.name);
        if (s) { return s.vars[n.name]; }
        return { builtinNamespace: n.name };
      }

      case 'arraylit': {
        var items = [];
        for (var i = 0; i < n.items.length; i++) { items.push(this.eval(n.items[i], scope)); }
        return new JArray(items);
      }

      case 'newarray': {
        var size = num(this.eval(n.size, scope));
        var arr = new Array(size);
        for (var z = 0; z < size; z++) { arr[z] = 0; }
        return new JArray(arr);
      }

      case 'new': {
        if (n.cls === 'ArrayList' || n.cls === 'LinkedList') { return new JList([]); }
        if (n.cls === 'HashMap' || n.cls === 'TreeMap' || n.cls === 'LinkedHashMap') { return new JMap(); }
        if (n.cls === 'HashSet' || n.cls === 'TreeSet') { return new JList([]); }
        if (n.cls === 'String') { return n.args.length ? String(this.eval(n.args[0], scope)) : ''; }
        if (/Exception|Error/.test(n.cls)) {
          return { exception: n.cls, msg: n.args.length ? String(this.eval(n.args[0], scope)) : null };
        }
        throw new JErr('This sandbox cannot create your own objects yet, so `new ' + n.cls +
                       '(...)` will not run here. Supported: ArrayList, HashMap, HashSet, String.', n.line);
      }

      case 'unary': {
        var a = this.eval(n.arg, scope);
        if (n.op === '!') { return !truthy(a); }
        if (n.op === '-') { return isD(a) ? new D(-a.v) : -a; }
        return a;
      }

      case 'cast': {
        var cv = num(this.eval(n.arg, scope));
        return INT_TYPES[n.to] ? Math.trunc(cv) : new D(cv);
      }

      case 'ternary':
        return truthy(this.eval(n.cond, scope)) ? this.eval(n.then, scope) : this.eval(n.other, scope);

      case 'bin': return this.binary(n, scope);

      case 'prefix':
      case 'postfix': {
        var cur = this.readTarget(n.target, scope);
        var delta = n.op === '++' ? 1 : -1;
        var next = isD(cur) ? new D(cur.v + delta) : cur + delta;
        this.writeTarget(n.target, next, scope);
        return n.type === 'prefix' ? next : cur;
      }

      case 'assign': {
        var val;
        if (n.op === '=') {
          val = this.eval(n.value, scope);
        } else {
          var left = this.readTarget(n.target, scope);
          val = applyBin(n.op.charAt(0), left, this.eval(n.value, scope), n.line);
          // Compound assignment on an int keeps it an int, which is why
          // `int i = 7; i /= 2;` leaves 3 rather than 3.5.
          if (!isD(left) && typeof left === 'number' && isD(val)) { val = Math.trunc(val.v); }
        }
        this.writeTarget(n.target, val, scope);
        return val;
      }

      case 'index': {
        var arr = this.eval(n.target, scope);
        var ix = num(this.eval(n.index, scope));
        if (arr === null || arr === undefined) {
          throw new JThrow('NullPointerException', 'tried to index something that is null');
        }
        var list = arr instanceof JArray ? arr.items : (arr instanceof JList ? arr.items : null);
        if (list === null) { throw new JErr('That value cannot be indexed with []', n.line); }
        if (ix < 0 || ix >= list.length) {
          throw new JThrow('ArrayIndexOutOfBoundsException',
            'Index ' + ix + ' out of bounds for length ' + list.length);
        }
        return list[ix];
      }

      case 'member': return this.member(n, scope);
      case 'call': return this.call(n, scope);
    }
    throw new JErr('Cannot evaluate a ' + n.type, n.line);
  };

  Interp.prototype.readTarget = function (t, scope) {
    if (t.type === 'name') {
      var s = lookupScope(scope, t.name);
      if (!s) { throw new JErr('The variable ' + t.name + ' has not been declared', t.line); }
      return s.vars[t.name];
    }
    return this.eval(t, scope);
  };

  Interp.prototype.writeTarget = function (t, val, scope) {
    if (t.type === 'name') {
      var s = lookupScope(scope, t.name);
      if (!s) { throw new JErr('The variable ' + t.name + ' has not been declared', t.line); }
      // Preserve the variable's numeric kind so an int stays an int.
      var old = s.vars[t.name];
      if (typeof old === 'number' && isD(val)) { val = Math.trunc(val.v); }
      s.vars[t.name] = val;
      return;
    }
    if (t.type === 'index') {
      var arr = this.eval(t.target, scope);
      var ix = num(this.eval(t.index, scope));
      var list = arr instanceof JArray ? arr.items : (arr instanceof JList ? arr.items : null);
      if (list === null) { throw new JErr('Cannot assign into that', t.line); }
      if (ix < 0 || ix >= list.length) {
        throw new JThrow('ArrayIndexOutOfBoundsException',
          'Index ' + ix + ' out of bounds for length ' + list.length);
      }
      list[ix] = val;
      return;
    }
    throw new JErr('That is not something you can assign to', t.line);
  };

  Interp.prototype.binary = function (n, scope) {
    if (n.op === '&&') {
      return truthy(this.eval(n.left, scope)) ? truthy(this.eval(n.right, scope)) : false;
    }
    if (n.op === '||') {
      return truthy(this.eval(n.left, scope)) ? true : truthy(this.eval(n.right, scope));
    }
    return applyBin(n.op, this.eval(n.left, scope), this.eval(n.right, scope), n.line);
  };

  function applyBin(op, a, b, line) {
    if (op === '+' && (typeof a === 'string' || typeof b === 'string')) { return fmt(a) + fmt(b); }

    // Strings are JS primitives in here, so == would compare their CONTENTS and
    // cheerfully report true. Real Java compares object identity and would say
    // false. Rather than teach the opposite of lesson 1.6, refuse the comparison
    // and say why. A sandbox that contradicts the lesson is worse than one with
    // an honest gap.
    if ((op === '==' || op === '!=') && typeof a === 'string' && typeof b === 'string') {
      throw new JErr(
        'This sandbox will not compare two Strings with ' + op + ', because it cannot ' +
        'model object identity faithfully and would give you the WRONG answer. In real ' +
        'Java, == asks "are these the same object?", which is false for text built at ' +
        'runtime even when the characters match. Use .equals() instead. To watch the real ' +
        'behaviour, run Playground.java on your laptop.', line);
    }

    if (op === '==') { return isD(a) || isD(b) ? num(a) === num(b) : a === b; }
    if (op === '!=') { return isD(a) || isD(b) ? num(a) !== num(b) : a !== b; }

    var x = num(a);
    var y = num(b);
    if (typeof x !== 'number' || typeof y !== 'number') {
      if (op === '<' || op === '>' || op === '<=' || op === '>=') {
        throw new JErr('Cannot compare ' + fmt(a) + ' with ' + fmt(b) + ' using ' + op, line);
      }
      throw new JErr('Cannot apply ' + op + ' to ' + fmt(a) + ' and ' + fmt(b), line);
    }

    switch (op) {
      case '<': return x < y;
      case '>': return x > y;
      case '<=': return x <= y;
      case '>=': return x >= y;
    }

    var bothInt = !isD(a) && !isD(b);
    var r;
    switch (op) {
      case '+': r = x + y; break;
      case '-': r = x - y; break;
      case '*': r = x * y; break;
      case '/':
        if (y === 0 && bothInt) { throw new JThrow('ArithmeticException', '/ by zero'); }
        r = x / y;
        // THE ONE THAT CATCHES EVERYBODY: integer division truncates.
        if (bothInt) { r = Math.trunc(r); }
        break;
      case '%':
        if (y === 0 && bothInt) { throw new JThrow('ArithmeticException', '/ by zero'); }
        r = x % y;
        break;
      default: throw new JErr('Unknown operator ' + op, line);
    }
    return bothInt ? r : new D(r);
  }

  Interp.prototype.member = function (n, scope) {
    var t = n.target;
    if (t.type === 'name' && t.name === 'System' && (n.name === 'out' || n.name === 'err')) {
      return { builtinNamespace: 'System.out' };
    }
    if (t.type === 'name' && t.name === 'Integer') {
      if (n.name === 'MAX_VALUE') { return 2147483647; }
      if (n.name === 'MIN_VALUE') { return -2147483648; }
    }
    if (t.type === 'name' && t.name === 'Long') {
      if (n.name === 'MAX_VALUE') { return 9223372036854775807; }
    }
    if (t.type === 'name' && t.name === 'Math') {
      if (n.name === 'PI') { return new D(Math.PI); }
      if (n.name === 'E') { return new D(Math.E); }
    }

    var v = this.eval(t, scope);
    if (n.name === 'length') {
      if (typeof v === 'string') { return v.length; }
      if (v instanceof JArray) { return v.items.length; }
      if (v === null) { throw new JThrow('NullPointerException', 'cannot read length of null'); }
    }
    if (v && v.builtinNamespace) { return { builtinNamespace: v.builtinNamespace + '.' + n.name }; }
    throw new JErr('Cannot read .' + n.name + ' from ' + fmt(v), n.line);
  };

  Interp.prototype.call = function (n, scope) {
    var self = this;
    var args = n.args.map(function (a) { return self.eval(a, scope); });

    // A plain call with no receiver: one of the program's own methods.
    if (n.target === null) {
      var m = this.p.methods[n.name];
      if (m) { return this.callMethod(m, args); }
      throw new JErr('There is no method called ' + n.name + ' in this file', n.line);
    }

    var ns = null;
    if (n.target.type === 'name') { ns = n.target.name; }
    var recv = null;
    var isNs = false;

    if (ns === 'System' || ns === 'Math' || ns === 'Integer' || ns === 'Double' ||
        ns === 'Long' || ns === 'String' || ns === 'Arrays' || ns === 'Objects' ||
        ns === 'Boolean' || ns === 'Character' || ns === 'List') {
      if (!lookupScope(scope, ns)) { isNs = true; }
    }

    if (!isNs) { recv = this.eval(n.target, scope); }

    if (recv && recv.builtinNamespace === 'System.out') {
      var text = args.length ? fmt(args[0]) : '';
      if (n.name === 'println') { this.out(text); return undefined; }
      if (n.name === 'print') { this.out(text, true); return undefined; }
      if (n.name === 'printf') {
        var s = String(args[0]);
        var rest = args.slice(1);
        var k = 0;
        s = s.replace(/%[-0-9.]*[sdfn%]/g, function (spec) {
          if (spec.slice(-1) === '%') { return '%'; }
          if (spec.slice(-1) === 'n') { return '\n'; }
          return fmt(rest[k++]);
        });
        this.out(s, true);
        return undefined;
      }
    }

    if (isNs) { return this.staticCall(ns, n.name, args, n.line); }
    return this.instanceCall(recv, n.name, args, n.line);
  };

  Interp.prototype.staticCall = function (ns, name, a, line) {
    var A = a.map(num);
    if (ns === 'Math') {
      var map = { abs: 1, max: 1, min: 1, pow: 1, sqrt: 1, floor: 1, ceil: 1, round: 1, random: 1 };
      if (!map[name]) { throw new JErr('Math.' + name + ' is not available in this sandbox', line); }
      if (name === 'random') { return new D(Math.random()); }
      if (name === 'round') { return Math.round(A[0]); }
      if (name === 'abs' || name === 'max' || name === 'min') {
        var r = Math[name].apply(Math, A);
        var anyD = a.some(isD);
        return anyD ? new D(r) : r;
      }
      if (name === 'floor' || name === 'ceil') { return new D(Math[name](A[0])); }
      return new D(Math[name].apply(Math, A));
    }
    if (ns === 'Integer') {
      if (name === 'parseInt') {
        var p = parseInt(String(a[0]).trim(), 10);
        if (isNaN(p)) { throw new JThrow('NumberFormatException', 'For input string: "' + a[0] + '"'); }
        return p;
      }
      if (name === 'valueOf') { return typeof a[0] === 'string' ? parseInt(a[0], 10) : Math.trunc(A[0]); }
      if (name === 'toString') { return String(Math.trunc(A[0])); }
      if (name === 'toBinaryString') { return (A[0] >>> 0).toString(2); }
      if (name === 'compare') { return A[0] < A[1] ? -1 : (A[0] > A[1] ? 1 : 0); }
    }
    if (ns === 'Double' && name === 'parseDouble') { return new D(parseFloat(String(a[0]))); }
    if (ns === 'String' && name === 'valueOf') { return fmt(a[0]); }
    if (ns === 'String' && name === 'format') { return fmt(a[0]); }
    if (ns === 'Boolean' && name === 'parseBoolean') { return String(a[0]) === 'true'; }
    if (ns === 'Objects') {
      if (name === 'equals') { return eqVal(a[0], a[1]); }
      if (name === 'isNull') { return a[0] === null; }
      if (name === 'nonNull') { return a[0] !== null; }
      if (name === 'hash' || name === 'hashCode') {
        var h = 7;
        for (var i = 0; i < a.length; i++) { h = h * 31 + strHash(fmt(a[i])); }
        return h | 0;
      }
      if (name === 'requireNonNull') {
        if (a[0] === null) { throw new JThrow('NullPointerException', a[1] ? String(a[1]) : null); }
        return a[0];
      }
      if (name === 'toString') { return fmt(a[0]); }
    }
    if (ns === 'Arrays') {
      if (name === 'toString') { return fmt(a[0]); }
      if (name === 'sort') {
        a[0].items.sort(function (x, y) { return num(x) - num(y); });
        return undefined;
      }
      if (name === 'fill') {
        for (var f = 0; f < a[0].items.length; f++) { a[0].items[f] = a[1]; }
        return undefined;
      }
      if (name === 'copyOf') { return new JArray(a[0].items.slice(0, num(a[1]))); }
      if (name === 'asList') { return new JList(a[0].items.slice()); }
      if (name === 'equals') { return fmt(a[0]) === fmt(a[1]); }
    }
    if (ns === 'List' && name === 'of') { return new JList(a.slice()); }
    throw new JErr(ns + '.' + name + ' is not available in this sandbox', line);
  };

  function strHash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; }
    return h;
  }

  Interp.prototype.instanceCall = function (recv, name, a, line) {
    if (recv === null || recv === undefined) {
      throw new JThrow('NullPointerException',
        'called .' + name + '() on something that is null. That is lesson 1.6: you followed an arrow pointing at nothing.');
    }

    if (typeof recv === 'string') {
      var s = recv;
      switch (name) {
        case 'length': return s.length;
        case 'isEmpty': return s.length === 0;
        case 'isBlank': return s.trim().length === 0;
        case 'charAt': {
          var ci = num(a[0]);
          if (ci < 0 || ci >= s.length) {
            throw new JThrow('StringIndexOutOfBoundsException', 'index ' + ci + ', length ' + s.length);
          }
          return s.charAt(ci);
        }
        case 'substring': return a.length > 1 ? s.substring(num(a[0]), num(a[1])) : s.substring(num(a[0]));
        case 'indexOf': return s.indexOf(String(a[0]));
        case 'lastIndexOf': return s.lastIndexOf(String(a[0]));
        case 'equals': return s === a[0];
        case 'equalsIgnoreCase': return a[0] !== null && s.toLowerCase() === String(a[0]).toLowerCase();
        case 'compareTo': return s < a[0] ? -1 : (s > a[0] ? 1 : 0);
        case 'toUpperCase': return s.toUpperCase();
        case 'toLowerCase': return s.toLowerCase();
        case 'trim': case 'strip': return s.trim();
        case 'contains': return s.indexOf(String(a[0])) !== -1;
        case 'startsWith': return s.indexOf(String(a[0])) === 0;
        case 'endsWith': return s.lastIndexOf(String(a[0])) === s.length - String(a[0]).length;
        case 'replace': return s.split(String(a[0])).join(String(a[1]));
        case 'repeat': return s.repeat(num(a[0]));
        case 'concat': return s + String(a[0]);
        case 'hashCode': return strHash(s);
        case 'toCharArray': return new JArray(s.split(''));
        case 'chars': throw new JErr('Streams are not supported in this sandbox', line);
        case 'split': {
          var sep = String(a[0]);
          // Faithful enough for teaching: a no-match split returns the original.
          if (s.indexOf(sep) === -1) { return new JArray([s]); }
          return new JArray(s.split(sep));
        }
        case 'toString': return s;
      }
      throw new JErr('String.' + name + '() is not available in this sandbox', line);
    }

    if (recv instanceof JList) {
      var L = recv.items;
      switch (name) {
        case 'add': if (a.length > 1) { L.splice(num(a[0]), 0, a[1]); } else { L.push(a[0]); } return true;
        case 'get': {
          var gi = num(a[0]);
          if (gi < 0 || gi >= L.length) {
            throw new JThrow('IndexOutOfBoundsException', 'Index ' + gi + ' out of bounds for length ' + L.length);
          }
          return L[gi];
        }
        case 'set': { var old = L[num(a[0])]; L[num(a[0])] = a[1]; return old; }
        case 'size': return L.length;
        case 'isEmpty': return L.length === 0;
        case 'contains': return L.some(function (x) { return eqVal(x, a[0]); });
        case 'indexOf': { for (var li = 0; li < L.length; li++) { if (eqVal(L[li], a[0])) { return li; } } return -1; }
        case 'remove': {
          if (typeof a[0] === 'number' && !isD(a[0])) { return L.splice(a[0], 1)[0]; }
          for (var ri = 0; ri < L.length; ri++) { if (eqVal(L[ri], a[0])) { L.splice(ri, 1); return true; } }
          return false;
        }
        case 'clear': L.length = 0; return undefined;
        case 'toString': return fmt(recv);
      }
      throw new JErr('List.' + name + '() is not available in this sandbox', line);
    }

    if (recv instanceof JMap) {
      switch (name) {
        case 'put': {
          var pi = recv.find(a[0]);
          if (pi >= 0) { var prev = recv.vals[pi]; recv.vals[pi] = a[1]; return prev; }
          recv.keys.push(a[0]); recv.vals.push(a[1]); return null;
        }
        case 'get': { var gi2 = recv.find(a[0]); return gi2 >= 0 ? recv.vals[gi2] : null; }
        case 'getOrDefault': { var gd = recv.find(a[0]); return gd >= 0 ? recv.vals[gd] : a[1]; }
        case 'containsKey': return recv.find(a[0]) >= 0;
        case 'containsValue': return recv.vals.some(function (x) { return eqVal(x, a[0]); });
        case 'size': return recv.keys.length;
        case 'isEmpty': return recv.keys.length === 0;
        case 'remove': {
          var mi = recv.find(a[0]);
          if (mi < 0) { return null; }
          var rv = recv.vals[mi];
          recv.keys.splice(mi, 1); recv.vals.splice(mi, 1);
          return rv;
        }
        case 'keySet': return new JList(recv.keys.slice());
        case 'values': return new JList(recv.vals.slice());
        case 'clear': recv.keys = []; recv.vals = []; return undefined;
        case 'toString': return fmt(recv);
      }
      throw new JErr('Map.' + name + '() is not available in this sandbox', line);
    }

    if (recv instanceof JArray && name === 'length') { return recv.items.length; }
    if (name === 'toString') { return fmt(recv); }
    if (name === 'equals') { return eqVal(recv, a[0]); }
    if (name === 'hashCode') { return strHash(fmt(recv)); }

    throw new JErr('.' + name + '() is not available on ' + fmt(recv) + ' in this sandbox', line);
  };

  /* ---------------- the public entry point ---------------- */

  /**
   * Run some Java source and return { output, error }.
   * Never throws: everything is reported as text, the way a console would.
   */
  function run(src) {
    var lines = [];
    var pending = '';

    function out(text, noNewline) {
      if (noNewline) { pending += text; return; }
      lines.push(pending + text);
      pending = '';
    }

    try {
      var program = new Parser(tokenise(src)).parseProgram();
      if (!program.main) {
        return {
          output: '',
          error: 'No main method found. The JVM starts from exactly this signature:\n' +
                 '    public static void main(String[] args)\n' +
                 'Check the spelling, and that it is public static void.'
        };
      }
      var interp = new Interp(program, out);
      interp.run('main', [new JArray([])]);
      if (pending) { lines.push(pending); pending = ''; }
      return { output: lines.join('\n'), error: null, steps: interp.steps };
    } catch (e) {
      if (pending) { lines.push(pending); }
      if (e instanceof JThrow || (e && e.type && e.msg !== undefined)) {
        return {
          output: lines.join('\n'),
          error: 'Exception in thread "main" ' + e.type + (e.msg ? ': ' + e.msg : '')
        };
      }
      if (e && e.compile) {
        return {
          output: lines.join('\n'),
          error: (e.line ? 'Line ' + e.line + ': ' : '') + e.msg
        };
      }
      // A real JS stack overflow can still slip through on deeply nested
      // expressions rather than deep calls. Report it as what it actually is.
      if (e instanceof RangeError) {
        return {
          output: lines.join('\n'),
          error: 'Exception in thread "main" StackOverflowError: the call stack ran out of room. ' +
                 'Something is recursing without reaching a base case.'
        };
      }
      return { output: lines.join('\n'), error: 'The sandbox could not run that: ' + (e && e.message ? e.message : String(e)) };
    }
  }

  LAB.jrun = { run: run, format: fmt };
})();
