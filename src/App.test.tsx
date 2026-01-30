import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { ParamEditor } from './App';
import type { Param, Model, ParamEditorRef } from './App';

const testParams: Param[] = [
  { id: 1, name: 'Назначение', type: 'string' },
  { id: 2, name: 'Длина', type: 'string' },
  { id: 3, name: 'Цвет', type: 'string' },
];

const testModel: Model = {
  paramValues: [
    { paramId: 1, value: 'повседневное' },
    { paramId: 2, value: 'макси' },
  ],
  colors: [],
};

describe('ParamEditor', () => {
  describe('отображение полей по params', () => {
    it('рендерит все параметры из списка params', () => {
      render(<ParamEditor params={testParams} model={testModel} />);

      expect(screen.getByLabelText('Назначение')).toBeInTheDocument();
      expect(screen.getByLabelText('Длина')).toBeInTheDocument();
      expect(screen.getByLabelText('Цвет')).toBeInTheDocument();
    });

    it('рендерит корректное количество полей', () => {
      render(<ParamEditor params={testParams} model={testModel} />);

      const inputs = screen.getAllByRole('textbox');
      expect(inputs).toHaveLength(3);
    });

    it('рендерит пустой редактор при пустом списке параметров', () => {
      render(<ParamEditor params={[]} model={{ paramValues: [], colors: [] }} />);

      const inputs = screen.queryAllByRole('textbox');
      expect(inputs).toHaveLength(0);
    });
  });

  describe('корректная инициализация из model.paramValues', () => {
    it('инициализирует значения из model.paramValues', () => {
      render(<ParamEditor params={testParams} model={testModel} />);

      expect(screen.getByLabelText('Назначение')).toHaveValue('повседневное');
      expect(screen.getByLabelText('Длина')).toHaveValue('макси');
    });

    it('инициализирует пустыми значениями параметры без значений в model', () => {
      render(<ParamEditor params={testParams} model={testModel} />);

      expect(screen.getByLabelText('Цвет')).toHaveValue('');
    });

    it('корректно обрабатывает пустую модель', () => {
      render(
        <ParamEditor
          params={testParams}
          model={{ paramValues: [], colors: [] }}
        />
      );

      expect(screen.getByLabelText('Назначение')).toHaveValue('');
      expect(screen.getByLabelText('Длина')).toHaveValue('');
      expect(screen.getByLabelText('Цвет')).toHaveValue('');
    });
  });

  describe('корректный результат getModel() после изменений', () => {
    it('getModel() возвращает начальные значения без изменений', () => {
      const ref = createRef<ParamEditorRef>();
      render(<ParamEditor ref={ref} params={testParams} model={testModel} />);

      const result = ref.current!.getModel();

      expect(result.paramValues).toEqual([
        { paramId: 1, value: 'повседневное' },
        { paramId: 2, value: 'макси' },
        { paramId: 3, value: '' },
      ]);
    });

    it('getModel() возвращает обновлённые значения после редактирования', async () => {
      const user = userEvent.setup();
      const ref = createRef<ParamEditorRef>();
      render(<ParamEditor ref={ref} params={testParams} model={testModel} />);

      const input = screen.getByLabelText('Назначение');
      await user.clear(input);
      await user.type(input, 'праздничное');

      const result = ref.current!.getModel();

      expect(result.paramValues).toContainEqual({
        paramId: 1,
        value: 'праздничное',
      });
    });

    it('getModel() сохраняет colors из исходной модели', () => {
      const modelWithColors: Model = {
        paramValues: [],
        colors: [{ id: 1, name: 'Красный', code: '#FF0000' }],
      };
      const ref = createRef<ParamEditorRef>();
      render(
        <ParamEditor ref={ref} params={testParams} model={modelWithColors} />
      );

      const result = ref.current!.getModel();

      expect(result.colors).toEqual([{ id: 1, name: 'Красный', code: '#FF0000' }]);
    });

    it('getModel() возвращает все параметры из params', async () => {
      const user = userEvent.setup();
      const ref = createRef<ParamEditorRef>();
      render(<ParamEditor ref={ref} params={testParams} model={testModel} />);

      const colorInput = screen.getByLabelText('Цвет');
      await user.type(colorInput, 'синий');

      const result = ref.current!.getModel();

      expect(result.paramValues).toHaveLength(3);
      expect(result.paramValues).toContainEqual({ paramId: 3, value: 'синий' });
    });
  });

  describe('интерактивность', () => {
    it('позволяет редактировать значение параметра', async () => {
      const user = userEvent.setup();
      render(<ParamEditor params={testParams} model={testModel} />);

      const input = screen.getByLabelText('Длина');
      await user.clear(input);
      await user.type(input, 'мини');

      expect(input).toHaveValue('мини');
    });

    it('позволяет редактировать несколько параметров независимо', async () => {
      const user = userEvent.setup();
      render(<ParamEditor params={testParams} model={testModel} />);

      const input1 = screen.getByLabelText('Назначение');
      const input2 = screen.getByLabelText('Длина');

      await user.clear(input1);
      await user.type(input1, 'деловое');

      await user.clear(input2);
      await user.type(input2, 'миди');

      expect(input1).toHaveValue('деловое');
      expect(input2).toHaveValue('миди');
    });
  });
});
