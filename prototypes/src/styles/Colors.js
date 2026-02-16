export const colors = {
    // Primarios
    primary: {
        50: '#f0f4ff',
        100: '#e0e9ff',
        200: '#c7d7ff',
        300: '#a5baff',
        400: '#8b9eff',
        500: '#6b7cff', // Color principal
        600: '#5568e6',
        700: '#4a57d4',
        800: '#3d47b3',
        900: '#34398a',
    },

    // Secundarios
    secondary: {
        50: '#f0fdf4',
        100: '#dcfce7',
        200: '#bbf7d0',
        300: '#86efac',
        400: '#4ade80',
        500: '#22c55e', // Verde éxito
        600: '#16a34a',
        700: '#15803d',
        800: '#166534',
        900: '#145231',
    },

    // Alertas
    success: '#22c55e',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',

    // Neutrales
    neutral: {
        0: '#ffffff',
        50: '#f9fafb',
        100: '#f3f4f6',
        200: '#e5e7eb',
        300: '#d1d5db',
        400: '#9ca3af',
        500: '#6b7280',
        600: '#4b5563',
        700: '#374151',
        800: '#1f2937',
        900: '#111827',
    },
}

// Tokens de diseño
export const tokens = {
    borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        full: '9999px',
    },

    shadow: {
        sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
        xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
    },

    spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        '2xl': '48px',
    },

    typography: {
        heading1: {
            fontSize: '32px',
            fontWeight: 700,
            lineHeight: '40px',
        },
        heading2: {
            fontSize: '24px',
            fontWeight: 700,
            lineHeight: '32px',
        },
        heading3: {
            fontSize: '20px',
            fontWeight: 600,
            lineHeight: '28px',
        },
        body: {
            fontSize: '16px',
            fontWeight: 400,
            lineHeight: '24px',
        },
        small: {
            fontSize: '14px',
            fontWeight: 400,
            lineHeight: '20px',
        },
    },
}