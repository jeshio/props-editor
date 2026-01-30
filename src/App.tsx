import { useRef, useState, forwardRef, useImperativeHandle } from 'react';

export interface Param {
  id: number;
  name: string;
  type: 'string';
}

export interface ParamValue {
  paramId: number;
  value: string;
}

export interface Color {
  id: number;
  name: string;
  code: string;
}

export interface Model {
  paramValues: ParamValue[];
  colors: Color[];
}

export interface Props {
  params: Param[];
  model: Model;
}

export interface ParamEditorRef {
  getModel: () => Model;
}

export const ParamEditor = forwardRef<ParamEditorRef, Props>(({ params, model }, ref) => {
  const [paramValues, setParamValues] = useState<Record<number, string>>(() => {
    const values: Record<number, string> = {};
    params.forEach((p) => (values[p.id] = ''));
    model.paramValues.forEach((pv) => (values[pv.paramId] = pv.value));
    return values;
  });

  useImperativeHandle(ref, () => ({
    getModel: () => ({
      paramValues: params.map((p) => ({
        paramId: p.id,
        value: paramValues[p.id] || '',
      })),
      colors: model.colors,
    }),
  }));

  const handleChange = (paramId: number, value: string) => {
    setParamValues((prev) => ({ ...prev, [paramId]: value }));
  };

  return (
    <div className="param-editor">
      {params.map((param) => (
        <div key={param.id} className="param-row">
          <label className="param-label" htmlFor={`param-${param.id}`}>
            {param.name}
          </label>
          <input
            id={`param-${param.id}`}
            type="text"
            className="param-input"
            value={paramValues[param.id] || ''}
            onChange={(e) => handleChange(param.id, e.target.value)}
          />
        </div>
      ))}
    </div>
  );
});

export const styles = `
.param-editor {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 400px;
}
.param-row {
  display: flex;
  align-items: center;
  gap: 16px;
}
.param-label {
  min-width: 120px;
}
.param-input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
}
`;

const params: Param[] = [
  { id: 1, name: 'Назначение', type: 'string' },
  { id: 2, name: 'Длина', type: 'string' },
];

const model: Model = {
  paramValues: [
    { paramId: 1, value: 'повседневное' },
    { paramId: 2, value: 'макси' },
  ],
  colors: [],
};

function App() {
  const editorRef = useRef<ParamEditorRef>(null);

  const handleGetModel = () => {
    if (editorRef.current) {
      const result = editorRef.current.getModel();
      console.log('getModel() result:', result);
      alert(JSON.stringify(result, null, 2));
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div style={{ padding: '24px' }}>
        <h1 style={{ marginBottom: '24px', fontSize: '24px' }}>
          Редактор параметров
        </h1>

        <ParamEditor ref={editorRef} params={params} model={model} />

        <button
          onClick={handleGetModel}
          style={{
            marginTop: '24px',
            padding: '10px 20px',
            backgroundColor: '#0066cc',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          getModel()
        </button>
      </div>
    </>
  );
}

export default App;
