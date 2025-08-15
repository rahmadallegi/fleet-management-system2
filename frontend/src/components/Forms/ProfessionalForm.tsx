import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { validateField } from '../../utils/validation';

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> {
  label: string;
  name: string;
  type?: 'text' | 'password' | 'email' | 'number' | 'date' | 'tel' | 'select' | 'textarea';
  value: string | number | readonly string[] | undefined;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  error?: string | null;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder,
  disabled = false,
  className = '',
  children,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);

  const inputType = type === 'password' && showPassword ? 'text' : type;

  return (
    <div className={`space-y-1 ${className}`}>
      <label className="form-label">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="relative">
        {type === 'select' ? (
          <select
            name={name}
            value={value}
            onChange={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            disabled={disabled}
            className={`form-input ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} ${
              disabled ? 'bg-gray-100 cursor-not-allowed' : ''
            }`}
            {...props}
          >
            {children}
          </select>
        ) : type === 'textarea' ? (
          <textarea
            name={name}
            value={value}
            onChange={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder}
            disabled={disabled}
            className={`form-input resize-none ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} ${
              disabled ? 'bg-gray-100 cursor-not-allowed' : ''
            }`}
            rows={4}
            {...props}
          />
        ) : (
          <input
            type={inputType}
            name={name}
            value={value}
            onChange={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder}
            disabled={disabled}
            className={`form-input ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} ${
              disabled ? 'bg-gray-100 cursor-not-allowed' : ''
            } ${type === 'password' ? 'pr-10' : ''}`}
            {...props}
          />
        )}

        {type === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}

        {value && !error && (
          <CheckCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-500" />
        )}
      </div>

      {error && (
        <div className="flex items-center space-x-1 form-error">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {focused && !error && (
        <div className="text-xs text-blue-600">
          {placeholder && `e.g., ${placeholder}`}
        </div>
      )}
    </div>
  );
};

interface FormSectionProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormSection: React.FC<FormSectionProps> = ({ title, description, children, className = '' }) => (
  <div className={`space-y-4 ${className}`}>
    {title && (
      <div className="border-b border-gray-200 pb-2">
        <h3 className="text-lg font-medium text-gray-900">{title}</h3>
        {description && (
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        )}
      </div>
    )}
    <div className="space-y-4">
      {children}
    </div>
  </div>
);

interface FormGridProps {
  columns?: number;
  children: React.ReactNode;
  className?: string;
}

export const FormGrid: React.FC<FormGridProps> = ({ columns = 2, children, className = '' }) => (
  <div className={`grid grid-cols-1 ${columns === 2 ? 'md:grid-cols-2' : `md:grid-cols-${columns}`} gap-4 ${className}`}>
    {children}
  </div>
);

interface FormActionsProps {
  children: React.ReactNode;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

export const FormActions: React.FC<FormActionsProps> = ({ children, align = 'right', className = '' }) => (
  <div className={`flex ${align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : 'justify-start'} space-x-3 pt-6 border-t border-gray-200 ${className}`}>
    {children}
  </div>
);

interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  email?: boolean;
  min?: number;
  max?: number;
}

interface ValidationSchema {
  [key: string]: ValidationRule;
}

interface ProfessionalFormProps {
  onSubmit: (data: { [key: string]: any }) => void;
  schema?: {
    rules: ValidationSchema;
    validate: (data: { [key: string]: any }) => { isValid: boolean; errors: { [key: string]: string | null } };
  };
  initialData?: { [key: string]: any };
  children: React.ReactNode;
  className?: string;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
}

export const ProfessionalForm: React.FC<ProfessionalFormProps> = ({
  onSubmit,
  schema,
  initialData = {},
  children,
  className = '',
  validateOnChange = true,
  validateOnBlur = true
}) => {
  const [data, setData] = useState<{ [key: string]: any }>(initialData);
  const [errors, setErrors] = useState<{ [key: string]: string | null }>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setData(prev => ({
      ...prev,
      [name]: newValue
    }));

    if (validateOnChange && schema && touched[name]) {
      const error = validateField(newValue, name, schema);
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    if (validateOnBlur && schema) {
      const error = validateField(value, name, schema);
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (schema) {
      const validation = schema.validate(data);
      setErrors(validation.errors);
      
      if (!validation.isValid) {
        const allTouched: { [key: string]: boolean } = {};
        Object.keys(schema.rules).forEach(field => {
          allTouched[field] = true;
        });
        setTouched(allTouched);
        return;
      }
    }

    onSubmit(data);
  };

  interface EnhancedChildProps {
    data: { [key: string]: any };
    errors: { [key: string]: string | null };
    touched: { [key: string]: boolean };
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  }

  const enhancedChildren = React.Children.map(children, child => {
    if (React.isValidElement<EnhancedChildProps>(child)) {
      return React.cloneElement(child, {
        data,
        errors,
        touched,
        onChange: handleChange,
        onBlur: handleBlur
      });
    }
    return child;
  });

  return (
    <form onSubmit={handleSubmit} className={`space-y-6 ${className}`}>
      {enhancedChildren}
    </form>
  );
};

interface WithFormFieldProps {
  data: { [key: string]: any };
  errors: { [key: string]: string | null };
  touched: { [key: string]: boolean };
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  name: string;
}

export const withFormField = <P extends object>(Component: React.ComponentType<P & FormFieldProps>) => {
  return ({ data, errors, touched, onChange, onBlur, name, ...props }: WithFormFieldProps & P) => {
    return (
      <Component
        name={name}
        value={data?.[name] || ''}
        onChange={onChange}
        onBlur={onBlur}
        error={touched?.[name] ? errors?.[name] : null}
        {...(props as P)}
      />
    );
  };
};

export const TextField = withFormField(FormField);
export const SelectField = withFormField(({ children, ...props }: FormFieldProps) => (
  <FormField type="select" {...props}>
    {children}
  </FormField>
));
export const TextAreaField = withFormField((props: FormFieldProps) => (
  <FormField type="textarea" {...props} />
));
export const PasswordField = withFormField((props: FormFieldProps) => (
  <FormField type="password" {...props} />
));
export const EmailField = withFormField((props: FormFieldProps) => (
  <FormField type="email" {...props} />
));
export const NumberField = withFormField((props: FormFieldProps) => (
  <FormField type="number" {...props} />
));
export const DateField = withFormField((props: FormFieldProps) => (
  <FormField type="date" {...props} />
));

export default ProfessionalForm;