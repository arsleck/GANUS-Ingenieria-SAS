import { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Save,
} from "lucide-react";

import DynamicFieldRenderer from "./DynamicFieldRenderer";

import "../../styles/fieldengine/dynamicFormRenderer.css";

const getInitialValues = (template) => {
  const initialValues = {};

  template.sections.forEach((section) => {
    section.fields.forEach((field) => {
      if (!field.visible) {
        return;
      }

      if (field.type === "boolean") {
        initialValues[field.key] =
          field.defaultValue === true ||
          field.defaultValue === "true";

        return;
      }

      if (field.type === "multiselect") {
        initialValues[field.key] = Array.isArray(
          field.defaultValue
        )
          ? field.defaultValue
          : [];

        return;
      }

      if (
        ["separator", "title", "note"].includes(field.type)
      ) {
        return;
      }

      initialValues[field.key] = field.defaultValue ?? "";
    });
  });

  return initialValues;
};

const isEmptyValue = (value) => {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === "string") {
    return value.trim() === "";
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
};

/**
 * `valoresIniciales` recibe los datos precargados del activo
 * identificado (FE-06). El contenedor debe cambiar la `key` del
 * componente cuando cambia el activo para reiniciar la captura.
 */
export default function DynamicFormRenderer({
  template,
  catalogs,
  onSubmit,
  valoresIniciales,
  submitLabel,
  permitirBorrador = true,
  camposBloqueados = [],
}) {
  const initialValues = useMemo(
    () => ({ ...getInitialValues(template), ...(valoresIniciales || {}) }),
    [template, valoresIniciales]
  );

  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const visibleSections = useMemo(
    () =>
      template.sections
        .map((section) => ({
          ...section,
          fields: section.fields.filter(
            (field) => field.visible !== false
          ),
        }))
        .filter((section) => section.fields.length > 0),
    [template]
  );

  const handleFieldChange = (fieldKey, nextValue) => {
    setValues((currentValues) => ({
      ...currentValues,
      [fieldKey]: nextValue,
    }));

    setErrors((currentErrors) => {
      if (!currentErrors[fieldKey]) {
        return currentErrors;
      }

      const nextErrors = {
        ...currentErrors,
      };

      delete nextErrors[fieldKey];

      return nextErrors;
    });

    setSubmitted(false);
  };

  const validateForm = () => {
    const nextErrors = {};
    const allFields = visibleSections.flatMap((section) => section.fields);

    allFields.forEach((field) => {
      if (["separator", "title", "note"].includes(field.type)) return;

      const value = values[field.key];

      if (field.required && isEmptyValue(value)) {
        nextErrors[field.key] = "Este campo es obligatorio.";
        return;
      }

      (field.validations || []).forEach((rule) => {
        if (nextErrors[field.key] || isEmptyValue(value)) return;
        const stringValue = String(value);
        const numericValue = Number(value);
        let message = "El valor ingresado no cumple la validación.";

        if (rule.type === "min" && Number.isFinite(numericValue) && numericValue < Number(rule.value)) message = rule.message || `El valor debe ser mayor o igual a ${rule.value}.`;
        if (rule.type === "max" && Number.isFinite(numericValue) && numericValue > Number(rule.value)) message = rule.message || `El valor debe ser menor o igual a ${rule.value}.`;
        if (rule.type === "minLength" && stringValue.length < Number(rule.value)) message = rule.message || `Debe tener al menos ${rule.value} caracteres.`;
        if (rule.type === "maxLength" && stringValue.length > Number(rule.value)) message = rule.message || `Debe tener máximo ${rule.value} caracteres.`;
        if (rule.type === "expression") {
          try {
            if (!(new RegExp(rule.value)).test(stringValue)) message = rule.message || "El formato ingresado no es válido.";
            else return;
          } catch {
            message = "La expresión de validación configurada no es válida.";
          }
        }
        if (rule.type === "dependency" || rule.type === "crossValidation") {
          const sourceValue = rule.sourceFieldKey ? values[rule.sourceFieldKey] : undefined;
          if (!rule.sourceFieldKey) return;
          const expected = rule.expectedValue;
          const matched = rule.operator === "notEquals" ? String(sourceValue) !== String(expected) : String(sourceValue) === String(expected);
          if (rule.action === "hide" ? matched : !matched) return;
          message = rule.message || "El valor no cumple la dependencia configurada.";
        }

        if (["min", "max", "minLength", "maxLength"].includes(rule.type) && !Number.isFinite(numericValue) && ["min", "max"].includes(rule.type)) return;
        const failed =
          (rule.type === "min" && numericValue < Number(rule.value)) ||
          (rule.type === "max" && numericValue > Number(rule.value)) ||
          (rule.type === "minLength" && stringValue.length < Number(rule.value)) ||
          (rule.type === "maxLength" && stringValue.length > Number(rule.value));
        if (failed) nextErrors[field.key] = message;
      });

      if (["list", "multiselect"].includes(field.type)) {
        const catalog = catalogs.find((item) => item.id === field.catalogId && item.active);
        const allowed = new Set(catalog?.values || []);
        if (!catalog) nextErrors[field.key] = "Este campo requiere un catálogo activo.";
        if (Array.isArray(value) && value.some((item) => !allowed.has(item))) nextErrors[field.key] = "Selecciona únicamente valores permitidos por el catálogo.";
        if (typeof value === "string" && value && !allowed.has(value)) nextErrors[field.key] = "El valor seleccionado no pertenece al catálogo.";
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (
    event,
    status = "completed"
) => {

    event.preventDefault();

    if (status === "completed") {

        const isValid = validateForm();

        if (!isValid) {

            setSubmitted(false);

            return;

        }

    }

    onSubmit?.(

        structuredClone(values),

        status

    );

    setSubmitted(true);

};

  const handleReset = () => {
    setValues(initialValues);
    setErrors({});
    setSubmitted(false);
  };

  return (
    <form
      className="dynamic-form"
      onSubmit={handleSubmit}
      noValidate
    >
      {submitted && (
        <div className="dynamic-form__success">
          <CheckCircle2 size={20} />

          <div>
            <strong>Información validada</strong>

            <p>
              El formulario fue procesado correctamente por
              Field Engine.
            </p>
          </div>
        </div>
      )}

      {Object.keys(errors).length > 0 && (
        <div className="dynamic-form__validation">
          <AlertCircle size={20} />

          <div>
            <strong>Revisa la información ingresada</strong>

            <p>
              Completa los campos obligatorios antes de
              continuar.
            </p>
          </div>
        </div>
      )}

      <div className="dynamic-form__sections">
        {visibleSections.map((section, sectionIndex) => (
          <section
            className="dynamic-form__section"
            key={section.id}
          >
            <header className="dynamic-form__section-header">
              <div className="dynamic-form__section-index">
                {String(sectionIndex + 1).padStart(2, "0")}
              </div>

              <div>
                <h2>{section.name}</h2>

                {section.description && (
                  <p>{section.description}</p>
                )}
              </div>
            </header>

            <div className="dynamic-form__fields">
              {section.fields.map((field) => (
                <DynamicFieldRenderer
                  key={field.id}
                  field={field}
                  value={values[field.key]}
                  error={errors[field.key]}
                  catalogs={catalogs}
                  onChange={handleFieldChange}
                  bloqueado={camposBloqueados.includes(field.key)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="dynamic-form__footer">
        <div className="dynamic-form__footer-info">
          <ClipboardCheck size={18} />

          <span>
            Formulario generado desde la versión{" "}
            {template.version} de la plantilla.
          </span>
        </div>

        <div className="dynamic-form__actions">
          <button
            type="button"
            className="dynamic-form__reset"
            onClick={handleReset}
          >
            Restablecer
          </button>

          {permitirBorrador && (
          <button
    type="button"
    className="dynamic-form__draft"
    onClick={(event) =>
        handleSubmit(event, "draft")
    }
>

    <Save size={18} />

    <span>
        Guardar borrador
    </span>

</button>
          )}

          <button
            type="submit"
            className="dynamic-form__submit"
          >
            <Save size={18} />

            <span>{submitLabel || "Guardar registro"}</span>
          </button>
        </div>
      </footer>
    </form>
  );
}