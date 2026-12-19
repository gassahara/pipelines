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

