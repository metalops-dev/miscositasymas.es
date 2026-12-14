import React from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { FormProvider, useForm, type FieldValues } from 'react-hook-form'
import { afterEach, expect, test, vi } from 'vitest'

import { Text } from '@/blocks/Form/Text'
import { Email } from '@/blocks/Form/Email'
import { Select } from '@/blocks/Form/Select'
import { Checkbox } from '@/blocks/Form/Checkbox'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('form validation identifies and describes invalid controls', async () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  function Form() {
    const methods = useForm<FieldValues>({
      defaultValues: { nombre: '', correo: '', tipo: '', acepta: false },
    })
    const { errors } = methods.formState
    return React.createElement(FormProvider, {
      ...methods,
      // oxlint-disable-next-line react/no-children-prop
      children: React.createElement(
        'form',
        { onSubmit: methods.handleSubmit(() => {}) },
        React.createElement(Text, {
          blockType: 'text',
          name: 'nombre',
          label: 'Nombre',
          required: true,
          errors,
          register: methods.register,
        }),
        React.createElement(Email, {
          blockType: 'email',
          name: 'correo',
          label: 'Correo',
          required: true,
          errors,
          register: methods.register,
        }),
        React.createElement(Select, {
          blockType: 'select',
          name: 'tipo',
          label: 'Tipo',
          required: true,
          options: [{ label: 'Uno', value: 'uno' }],
          errors,
          control: methods.control,
        }),
        React.createElement(Checkbox, {
          blockType: 'checkbox',
          name: 'acepta',
          label: 'Acepta',
          required: true,
          errors,
          register: methods.register,
        }),
        React.createElement('button', { type: 'submit' }, 'Enviar'),
      ),
    })
  }

  render(React.createElement(Form))
  fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))
  await waitFor(() => expect(screen.getAllByText('Este campo es obligatorio')).toHaveLength(4))
  for (const name of ['nombre', 'correo', 'tipo', 'acepta']) {
    const control = document.getElementById(name)!
    expect(control.getAttribute('aria-required')).toBe('true')
    expect(control.getAttribute('aria-invalid')).toBe('true')
    expect(document.getElementById(control.getAttribute('aria-describedby')!)?.textContent).toBe(
      'Este campo es obligatorio',
    )
  }
  fireEvent.change(document.getElementById('correo')!, { target: { value: 'incorrecto' } })
  fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))
  await screen.findByText('Introduce un valor válido')
})
