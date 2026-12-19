var typeschema = {
  agent: { dna: { type: 'object', required: true }, pipeline: { type: 'function', required: true } },
  oracledna: { identity: { type: 'object', required: true }, pipeline: { type: 'object', required: true }, presentation: { type: 'object', required: false } },
  layoutcomponent: { key: { type: 'string', required: true }, parent: { type: 'string' }, id: { type: 'string' }, datapath: { type: 'string' } },
  pipeline: { stages: { type: 'array', required: true }, briefcase: { type: 'object', required: false } },
  stage: { id: { type: 'string', required: true }, type: { type: 'string', required: true }, intent: { type: 'string' }, blocks: { type: 'array' }, async: { type: 'boolean' }, briefcase: { type: 'object', required: false } },
  block: { id: { type: 'string', required: true }, type: { type: 'string', required: true }, ref: { type: 'string' }, intent: { type: 'string' }, args: { type: 'array' }, output: { type: 'string' }, target: { type: 'string' }, datapath: { type: 'string' }, mappings: { type: 'object' }, inputs: { type: 'array' }, outputs: { type: 'object' } },
  rewriterspec: { rewriter: { type: 'function', required: true }, label: { type: 'string', required: true } },
  responseadapter: { functionname: { type: 'string', required: true }, registerkey: { type: 'string', required: true }, pipelinesource: { type: 'string', required: true }, targetapiref: { type: 'string', required: true }, validatedfields: { type: 'array' } },
  paramadapter: { functionname: { type: 'string', required: true }, registerkey: { type: 'string', required: true }, pipelinesource: { type: 'string', required: true }, targetapiref: { type: 'string', required: true }, readkeys: { type: 'array', required: true } },
  blockcontract: { id: { type: 'string', required: true }, type: { type: 'string', required: true }, reads: { type: 'array' }, ref: { type: 'string' }, schemaref: { type: 'string' }, responseadapterref: { type: 'string' }, paramsfrom: { type: 'string' }, resultto: { type: 'string' }, datalabel: { type: 'string' }, targetlabel: { type: 'string' }, stylizer: { type: 'function' }, output: { type: 'string' } }
};

function validatefields(value, fieldspecs) {
  if (value == null) return ['VALUE IS NULL OR UNDEFINED'];
  var keys = Object.keys(fieldspecs || {});
  return keys.reduce(function(errors, key) {
    var rules = fieldspecs[key];
    var propvalue = value[key];
    if (rules.required && propvalue == null) {
      errors.push('REQUIRED PROPERTY "' + key + '" IS MISSING');
    } else if (propvalue != null && rules.type) {
      var actual = Array.isArray(propvalue) ? 'array' : typeof propvalue;
      if (actual !== rules.type) {
        errors.push('PROPERTY "' + key + '" MUST BE OF TYPE ' + rules.type + ' (GOT ' + actual + ')');
      }
    }
    return errors;
  }, []);
}

var validate = function(value, schemaname) {
  var schema = typeschema[schemaname];
  if (!schema) return { tag: 'success' };
  var errors = validatefields(value, schema);
  return errors.length
    ? { tag: 'failure', message: 'VALIDATION FAILED FOR SCHEMA "' + schemaname + '": ' + errors.join('; ') }
    : { tag: 'success' };
};

function validateschemainner(value, schema, context, registry, strict) {
  var errors = [];
  var curr = typeof schema === 'string' ? registry[schema] : schema;
  if (curr && curr.schemaref) curr = registry[curr.schemaref];
  if (!curr) return Promise.resolve(errors);

  if (curr.type && curr.type !== 'any') {
    var actualtype = Array.isArray(value) ? 'array' : typeof value;
    if (actualtype !== curr.type && !(curr.type === 'integer' && actualtype === 'number' && Math.floor(value) === value)) {
      return Promise.resolve([context + ': TYPE MISMATCH. EXPECTED ' + curr.type + ', GOT ' + actualtype]);
    }
  }

  if (curr.oneof) {
    var branches = [];
    var oi = 0;
    var nextoneof = function() {
      if (oi >= curr.oneof.length) {
        var branchtext = branches.map(function(b) {
          return '  · ' + b.label + ': ' + b.errs.join('; ') + '\n';
        }).join('');
        return Promise.resolve([context + ': NO MATCHING VARIANT IN ONEOF.\n' + branchtext]);
      }
      var s = curr.oneof[oi];
      oi += 1;
      var label = s.required ? 'variant with keys [' + s.required.join(', ') + ']' : 'variant ' + (oi - 1);
      return validateschemainner(value, s, context + '<oneOf:' + (oi - 1) + '>', registry, strict).then(function(errs) {
        if (errs.length === 0) return [];
        branches.push({ label: label, errs: errs });
        return nextoneof();
      });
    };
    return nextoneof();
  }

  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    if (strict && curr.strict !== false) {
      var allowedmap = {};
      var required = curr.required || [];
      var optional = curr.optional || [];
      var propertykeys = Object.keys(curr.properties || {});
      required.forEach(function(r) { allowedmap[r] = true; });
      optional.forEach(function(o) { allowedmap[o] = true; });
      propertykeys.forEach(function(pk) { allowedmap[pk] = true; });

      var valuekeys = Object.keys(value);
      valuekeys.forEach(function(vk) {
        if (!allowedmap[vk]) errors.push(context + ': UNEXPECTED PROPERTY "' + vk + '"');
      });
    }

    var req = curr.required || [];
    req.forEach(function(r) {
      if (!(r in value)) errors.push(context + ': MISSING REQUIRED PROPERTY "' + r + '"');
    });

    if (curr.properties) {
      var keys = Object.keys(value);
      var ki = 0;
      var nextproperty = function() {
        if (ki >= keys.length) return Promise.resolve(errors);
        var k = keys[ki];
        ki += 1;
        if (curr.properties[k]) {
          return validateschemainner(value[k], curr.properties[k], context + '.' + k, registry, strict).then(function(childerrors) {
            childerrors.forEach(function(ce) { errors.push(ce); });
            return nextproperty();
          });
        }
        return nextproperty();
      };
      return nextproperty();
    }
  }

  if (curr.items && Array.isArray(value)) {
    var ii = 0;
    var nextitem = function() {
      if (ii >= value.length) return Promise.resolve(errors);
      var item = value[ii];
      ii += 1;
      return validateschemainner(item, curr.items, context + '[' + (ii - 1) + ']', registry, strict).then(function(itemerrors) {
        itemerrors.forEach(function(ie) { errors.push(ie); });
        return nextitem();
      });
    };
    return nextitem();
  }

  var validators = curr.validators || [];
  var vi2 = 0;
  var nextvalidator = function() {
    if (vi2 >= validators.length) return Promise.resolve(errors);
    var verrors = validators[vi2](value, context);
    vi2 += 1;
    verrors.forEach(function(ve) { errors.push(ve); });
    return nextvalidator();
  };
  return nextvalidator();
}

function validateschema(value, schema, context, registry, strict) {
  if (context === undefined) context = 'stream';
  if (registry === undefined) registry = {};
  if (strict === undefined) strict = false;
  return validateschemainner(value, schema, context, registry, strict);
}

