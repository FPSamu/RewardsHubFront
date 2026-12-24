import { useId, useState } from 'react';
import { errorMessage } from '../../services/platformAdmin/api';
import { APPS, AUDIENCES, PLATFORMS } from './labels';
import { ErrorNote } from './Status';

const EMPTY = {
  key: '', description: '', apps: [], platforms: ['ios', 'android'], minVersion: '',
  audience: 'everyone', userIds: [], businessIds: [], percentage: 10, reviewBy: '',
};

const inputClass =
  'w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-[15px] text-neutral-950 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-border';

const Field = ({ label, hint, children }) => {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[14px] font-semibold text-neutral-900">{label}</label>
      {children({ id, 'aria-describedby': hint ? `${id}-hint` : undefined })}
      {hint && <p id={`${id}-hint`} className="mt-1 text-[13px] text-neutral-600">{hint}</p>}
    </div>
  );
};

const Choices = ({ legend, type, options, isChecked, onChange }) => {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1 text-[14px] font-semibold text-neutral-900">{legend}</legend>
      <div className="flex flex-wrap gap-x-5">
        {options.map(([value, label]) => (
          <label key={value} className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[15px] text-neutral-900">
            <input type={type} name={name} checked={isChecked(value)} onChange={() => onChange(value)} className="h-4 w-4 accent-brand-primary" />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
};

const parseIds = (text) => text.split(/[\s,;]+/).filter(Boolean);

/** Crear (sin `flag`) o editar. `onSave` recibe solo los campos y devuelve una promesa. */
export const FlagForm = ({ flag, onSave, onCancel }) => {
  const [form, setForm] = useState(() => {
    const initial = { ...EMPTY, ...flag };
    return {
      ...initial,
      minVersion: initial.minVersion ?? '',
      reviewBy: initial.reviewBy ?? '',
      percentage: String(initial.percentage),
      userIds: initial.userIds.join('\n'),
      businessIds: initial.businessIds.join('\n'),
    };
  });
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));
  const onInput = (field) => (e) => set(field)(e.target.value);
  const toggle = (field) => (value) =>
    setForm((f) => ({
      ...f,
      [field]: f[field].includes(value) ? f[field].filter((v) => v !== value) : [...f[field], value],
    }));

  const isMobile = form.apps.includes('client_app') || form.apps.includes('business_app');

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = {
        description: form.description,
        apps: form.apps,
        platforms: form.platforms,
        minVersion: form.minVersion.trim() || null,
        audience: form.audience,
        userIds: parseIds(form.userIds),
        businessIds: parseIds(form.businessIds),
        percentage: form.percentage.trim() === '' ? NaN : Number(form.percentage),
        reviewBy: form.reviewBy || null,
        reason,
      };
      await onSave(flag ? body : { ...body, key: form.key.trim() });
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      {!flag && (
        <Field label="Clave" hint="Minúsculas y guiones bajos, como business_campaigns. No se puede cambiar después.">
          {(p) => <input {...p} required value={form.key} onChange={onInput('key')} autoCapitalize="none" autoCorrect="off" spellCheck="false" className={`${inputClass} font-mono`} />}
        </Field>
      )}
      <Field label="Qué hace">
        {(p) => <input {...p} required maxLength={300} value={form.description} onChange={onInput('description')} className={inputClass} />}
      </Field>

      <Choices legend="Dónde aplica" type="checkbox" options={APPS} isChecked={(v) => form.apps.includes(v)} onChange={toggle('apps')} />

      {isMobile && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Choices legend="Plataformas" type="checkbox" options={PLATFORMS} isChecked={(v) => form.platforms.includes(v)} onChange={toggle('platforms')} />
          <Field label="Versión mínima de la app" hint="Primera versión que ya trae la función. Vacío: cualquiera.">
            {(p) => <input {...p} value={form.minVersion} onChange={onInput('minVersion')} placeholder="1.2.3" className={inputClass} />}
          </Field>
        </div>
      )}

      <Choices legend="Para quién" type="radio" options={AUDIENCES} isChecked={(v) => form.audience === v} onChange={set('audience')} />

      {form.audience === 'selected' && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Ids de clientes" hint="Uno por línea.">
            {(p) => <textarea {...p} rows={3} value={form.userIds} onChange={onInput('userIds')} spellCheck="false" className={`${inputClass} font-mono text-[13px]`} />}
          </Field>
          <Field label="Ids de negocios" hint="Uno por línea.">
            {(p) => <textarea {...p} rows={3} value={form.businessIds} onChange={onInput('businessIds')} spellCheck="false" className={`${inputClass} font-mono text-[13px]`} />}
          </Field>
        </div>
      )}
      {form.audience === 'percentage' && (
        <Field label="Porcentaje de cuentas" hint="Cada cuenta conserva siempre el mismo resultado. Quien no ha iniciado sesión no la ve.">
          {(p) => <input {...p} type="number" min="0" max="100" step="1" required value={form.percentage} onChange={onInput('percentage')} className={`${inputClass} max-w-[8rem] tabular-nums`} />}
        </Field>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Revisar antes del" hint="Para no olvidar quitarla cuando ya esté en todos.">
          {(p) => <input {...p} type="date" value={form.reviewBy} onChange={onInput('reviewBy')} className={inputClass} />}
        </Field>
        <Field label="Motivo del cambio" hint="Opcional. Queda en el registro.">
          {(p) => <input {...p} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass} />}
        </Field>
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving} className="min-h-[44px] rounded-md bg-brand-primary px-5 text-[15px] font-semibold text-neutral-950 hover:bg-rh-brand-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 disabled:opacity-60">
          {saving ? 'Guardando…' : flag ? 'Guardar cambios' : 'Crear apagada'}
        </button>
        <button type="button" onClick={onCancel} disabled={saving} className="min-h-[44px] rounded-md px-4 text-[15px] font-semibold text-neutral-800 hover:bg-neutral-100">
          Cancelar
        </button>
      </div>
    </form>
  );
};
