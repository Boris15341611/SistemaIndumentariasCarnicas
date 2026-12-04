import React from 'react';

interface TerminosProps {
    onVolver: () => void;
}

export const Terminos: React.FC<TerminosProps> = ({ onVolver }) => {
    return (
        <div style={{ padding: '3rem 1rem', maxWidth: '800px', margin: '0 auto', color: '#1f2937' }}>
            <h1 style={{ color: '#991b1b', marginBottom: '1rem' }}>📜 Términos y Condiciones - CárnicosPro</h1>
            <p style={{ lineHeight: '1.6', marginBottom: '1.5rem' }}>
                Bienvenido a CárnicosPro. Al utilizar nuestra plataforma para la compra de indumentaria y equipamiento cárnico, aceptas cumplir con nuestros estándares de higiene y normativas de seguridad industrial.
            </p>

            {/* Botón para regresar al catálogo usando la prop onVolver */}
            <button
                onClick={onVolver}
                style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#991b1b',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                }}
            >
                ← Volver a la Tienda
            </button>
        </div>
    );
};