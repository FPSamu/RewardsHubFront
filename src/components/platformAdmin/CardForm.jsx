import { useContext, useId, useState } from 'react';
import { errorMessage, uploadCardImage } from '../../services/platformAdmin/api';
import { mexicoDay, PLATFORMS } from './labels';
import { Choices, Field, inputClass, pageButton } from './parts';
import { ErrorNote } from './Status';
import { AuthErrorContext } from './usePanelData';

const DAY_MS = 86_400_000;

const emptyCard = () => ({
  title: '', text: '', imageUrl: null, buttonLabel: '', buttonUrl: '', platforms: ['ios', 'android'],
  startDay: mexicoDay(), endDay: mexicoDay(new Date(Date.now() + 6 * DAY_MS)),
});

/** Copia de la tarjeta de la app (home_card_view.dart). Si cambia una, cambia la otra. */
const Preview = ({ card, onImageError }) => (
  <div className="w-full max-w-[343px] overflow-hidden rounded-[20px] bg-white shadow-md">
    {card.imageUrl && <img src={card.imageUrl} alt="" onError={onImageError} className="aspect-[2/1] w-full object-cover" />}
    <div className="p-4">
      <p className="break-words text-[16px] font-bold leading-snug text-neutral-950">{card.title || 'Título'}</p>
      {card.text && <p className="mt-1 whitespace-pre-line break-words text-[14px] leading-snug text-neutral-600">{card.text}</p>}
      {card.buttonLabel && (
        <p className="mt-3 flex min-h-[44px] items-center justify-center rounded-xl bg-brand-primary px-4 text-center text-[14px] font-bold text-neutral-950">{card.buttonLabel}</p>
      )}
    </div>
  </div>
);

/** Crear (sin `card`) o editar. `onSave` recibe los campos y devuelve una promesa. */
export const CardForm = ({ card, onSave, onCancel }) => {
  const onAuthError = useContext(AuthErrorContext);
  const imageId = useId();
  const [form, setForm] = useState(() => {
    const { title, text, imageUrl, buttonLabel, buttonUrl, platforms, startDay, endDay } = card ?? emptyCard();
    return { title, text: text ?? '', imageUrl, buttonLabel: buttonLabel ?? '', buttonUrl: buttonUrl ?? '', platforms, startDay, endDay };
  });
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState('');

  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));
  const onInput = (field) => (e) => set(field)(e.target.value);
  const togglePlatform = (value) => setForm((f) => ({
    ...f, platforms: f.platforms.includes(value) ? f.platforms.filter((v) => v !== value) : [...f.platforms, value],
  }));

  const pickImage = async (e) => {
    const [file] = e.target.files;
    // Permite volver a elegir el mismo archivo tras un error
    e.target.value = '';
    if (!file) return;
    setBusy('image');
    setImageError('');
    try {
      set('imageUrl')(await uploadCardImage(file));
    } catch (err) {
      onAuthError(err);
      setImageError(errorMessage(err));
    } finally {
      setBusy('');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const draft = e.nativeEvent.submitter?.value === 'draft';
    setBusy(draft ? 'draft' : 'save');
    setError('');
    try {
      await onSave(card ? form : { ...form, isActive: !draft });
    } catch (err) {
      setError(errorMessage(err));
      setBusy('');
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_343px]">
      <div className="space-y-5">
        <Field label="Título">
          {(p) => <input {...p} required maxLength={60} value={form.title} onChange={onInput('title')} className={inputClass} />}
        </Field>
        <Field label="Texto" hint="Opcional. Hasta 200 caracteres.">
          {(p) => <textarea {...p} rows={3} maxLength={200} value={form.text} onChange={onInput('text')} className={inputClass} />}
        </Field>

        <div>
          <p className="mb-1 text-[14px] font-semibold text-neutral-900">Imagen</p>
          <div className="flex flex-wrap gap-3">
            <label htmlFor={imageId} className={`${pageButton} inline-flex cursor-pointer items-center focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-neutral-950`}>
              {busy === 'image' ? 'Subiendo…' : form.imageUrl ? 'Cambiar imagen' : 'Elegir imagen'}
              <input id={imageId} type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(busy)} onChange={pickImage} className="sr-only" />
            </label>
            {form.imageUrl && (
              <button type="button" disabled={Boolean(busy)} onClick={() => { set('imageUrl')(null); setImageError(''); }} className={pageButton}>Quitar imagen</button>
            )}
          </div>
          <p className="mt-1 text-[13px] text-neutral-600">Opcional. JPG, PNG o WebP de hasta 5 MB. Se recorta al doble de ancho que de alto.</p>
          {imageError && <div className="mt-2"><ErrorNote>{imageError}</ErrorNote></div>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Texto del botón" hint="Opcional. Si lo pones, falta su enlace.">
            {(p) => <input {...p} maxLength={24} required={Boolean(form.buttonUrl)} value={form.buttonLabel} onChange={onInput('buttonLabel')} className={inputClass} />}
          </Field>
          <Field label="Enlace del botón" hint="Debe empezar con https://">
            {(p) => <input {...p} type="url" inputMode="url" pattern="https://.+" title="Debe empezar con https://" maxLength={500} required={Boolean(form.buttonLabel)} value={form.buttonUrl} onChange={onInput('buttonUrl')} className={inputClass} />}
          </Field>
        </div>

        <Choices legend="Plataformas" type="checkbox" options={PLATFORMS} isChecked={(v) => form.platforms.includes(v)} onChange={togglePlatform} />

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Primer día">
            {(p) => <input {...p} type="date" required value={form.startDay} onChange={onInput('startDay')} className={inputClass} />}
          </Field>
          <Field label="Último día" hint="Se ve hasta el final de este día, hora de la Ciudad de México.">
            {(p) => <input {...p} type="date" required min={form.startDay} value={form.endDay} onChange={onInput('endDay')} className={inputClass} />}
          </Field>
        </div>

        {error && <ErrorNote>{error}</ErrorNote>}

        <div className="flex flex-wrap gap-3">
          <button type="submit" value="save" disabled={Boolean(busy)} className="min-h-[44px] rounded-md bg-brand-primary px-5 text-[15px] font-semibold text-neutral-950 hover:bg-rh-brand-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 disabled:opacity-60">
            {busy === 'save' ? 'Guardando…' : card ? 'Guardar cambios' : 'Publicar tarjeta'}
          </button>
          {!card && (
            <button type="submit" value="draft" disabled={Boolean(busy)} className={pageButton}>{busy === 'draft' ? 'Guardando…' : 'Guardar sin publicar'}</button>
          )}
          <button type="button" onClick={onCancel} disabled={Boolean(busy)} className="min-h-[44px] rounded-md px-4 text-[15px] font-semibold text-neutral-800 hover:bg-neutral-100">Cancelar</button>
        </div>
      </div>

      <div className="min-w-0">
        <p className="mb-2 text-[14px] font-semibold text-neutral-900">Así se verá en la app</p>
        <div className="flex justify-center rounded-lg bg-neutral-100 p-4 lg:p-3">
          <Preview card={form} onImageError={() => setImageError('La imagen se subió, pero no se puede mostrar. Quítala o prueba con otra.')} />
        </div>
      </div>
    </form>
  );
};
