import { useState } from 'react';
import { addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { productsCollection, storage } from './firebase';

function App() {
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    tipo: '',
    marca: '',
    categoria: '',
    imagen: null
  });
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.nombre.trim()) newErrors.nombre = 'El nombre es requerido';
    if (!formData.descripcion.trim()) newErrors.descripcion = 'La descripción es requerida';
    if (!formData.precio) newErrors.precio = 'El precio es requerido';
    if (isNaN(formData.precio) || parseFloat(formData.precio) <= 0) {
      newErrors.precio = 'El precio debe ser un número válido mayor a 0';
    }
    if (!formData.tipo.trim()) newErrors.tipo = 'El tipo es requerido';
    if (!formData.marca.trim()) newErrors.marca = 'La marca es requerida';
    if (!formData.categoria.trim()) newErrors.categoria = 'La categoría es requerida';
    if (!formData.imagen) newErrors.imagen = 'La imagen es requerida';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setSuccess(false);
    
    try {
      console.log('🚀 Iniciando subida de producto...');
      
      // Subir imagen a Firebase Storage
      const imageRef = ref(storage, `productos/${Date.now()}_${formData.imagen.name}`);
      console.log('📤 Subiendo imagen a Storage...');
      const snapshot = await uploadBytes(imageRef, formData.imagen);
      const imageUrl = await getDownloadURL(snapshot.ref);
      console.log('✅ Imagen subida exitosamente:', imageUrl);
      
      // Guardar documento en Firestore
      const productoData = {
        Nombre: formData.nombre.trim(),
        Descripcion: formData.descripcion.trim(),
        Precio: parseFloat(formData.precio),
        Tipo: formData.tipo.trim(),
        Marca: formData.marca.trim(),
        Categoria: formData.categoria.trim(),
        ruta_imagen: imageUrl,
        fecha_creacion: new Date()
      };
      
      console.log('💾 Guardando producto en Firestore...');
      console.log('📊 Datos del producto:', productoData);
      
      const docRef = await addDoc(productsCollection, productoData);
      console.log('✅ Producto guardado con ID:', docRef.id);
      
      // Limpiar formulario y mostrar éxito
      setFormData({
        nombre: '',
        descripcion: '',
        precio: '',
        tipo: '',
        marca: '',
        categoria: '',
        imagen: null
      });
      setSuccess(true);
      
      // Ocultar mensaje de éxito después de 3 segundos
      setTimeout(() => setSuccess(false), 3000);
      
    } catch (error) {
      console.error('❌ Error al guardar el producto:', error);
      alert(`Error al guardar el producto: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{minHeight: '100vh', backgroundColor: '#f3f4f6', padding: '2rem 1rem'}}>
      <div style={{maxWidth: '42rem', margin: '0 auto'}}>
        <div style={{backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', padding: '2rem'}}>
          <h1 style={{fontSize: '1.875rem', fontWeight: 'bold', textAlign: 'center', color: '#1f2937', marginBottom: '2rem'}}>
            🏥 Registro de Productos Farmacéuticos
          </h1>
          
          {/* Botón de navegación */}
          <div style={{textAlign: 'center', marginBottom: '2rem'}}>
            <button
              onClick={() => window.open('../actualizarCatalogo.html', '_blank')}
              style={{
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '0.5rem',
                fontSize: '1rem',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
              onMouseOver={(e) => {
                e.target.style.backgroundColor = '#059669';
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 6px 8px -1px rgba(0, 0, 0, 0.15)';
              }}
              onMouseOut={(e) => {
                e.target.style.backgroundColor = '#10b981';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
              }}
            >
              📊 Ir al Generador de JSON
            </button>
          </div>
          
          <div style={{marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#dbeafe', border: '1px solid #3b82f6', color: '#1e40af', borderRadius: '0.5rem'}}>
            <strong>✅ Firebase Conectado:</strong> Base de datos "farmacia" - Colección "productos"
          </div>
          
          {success && (
            <div style={{marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#d1fae5', border: '1px solid #34d399', color: '#065f46', borderRadius: '0.5rem'}}>
              🎉 ¡Producto guardado exitosamente en Firebase!
            </div>
          )}
          
          <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
            <div>
              <label htmlFor="nombre" style={{display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem'}}>
                Nombre del Producto *
              </label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: `1px solid ${errors.nombre ? '#ef4444' : '#d1d5db'}`,
                  borderRadius: '0.5rem',
                  outline: 'none',
                  fontSize: '1rem'
                }}
                placeholder="Ej: Sebiaclear - Gel espumoso"
              />
              {errors.nombre && (
                <p style={{marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626'}}>{errors.nombre}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="descripcion" style={{display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem'}}>
                Descripción *
              </label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleInputChange}
                rows="3"
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: `1px solid ${errors.descripcion ? '#ef4444' : '#d1d5db'}`,
                  borderRadius: '0.5rem',
                  outline: 'none',
                  fontSize: '1rem',
                  resize: 'vertical'
                }}
                placeholder="Describe las características y beneficios del producto"
              />
              {errors.descripcion && (
                <p style={{marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626'}}>{errors.descripcion}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="precio" style={{display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem'}}>
                Precio (€) *
              </label>
              <input
                type="number"
                id="precio"
                name="precio"
                value={formData.precio}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: `1px solid ${errors.precio ? '#ef4444' : '#d1d5db'}`,
                  borderRadius: '0.5rem',
                  outline: 'none',
                  fontSize: '1rem'
                }}
                placeholder="0.00"
              />
              {errors.precio && (
                <p style={{marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626'}}>{errors.precio}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="tipo" style={{display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem'}}>
                Tipo de Producto *
              </label>
              <input
                type="text"
                id="tipo"
                name="tipo"
                value={formData.tipo}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: `1px solid ${errors.tipo ? '#ef4444' : '#d1d5db'}`,
                  borderRadius: '0.5rem',
                  outline: 'none',
                  fontSize: '1rem'
                }}
                placeholder="Ej: Gel espumoso, Crema, Pastillas, Jarabe..."
              />
              {errors.tipo && (
                <p style={{marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626'}}>{errors.tipo}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="marca" style={{display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem'}}>
                Marca *
              </label>
              <input
                type="text"
                id="marca"
                name="marca"
                value={formData.marca}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: `1px solid ${errors.marca ? '#ef4444' : '#d1d5db'}`,
                  borderRadius: '0.5rem',
                  outline: 'none',
                  fontSize: '1rem'
                }}
                placeholder="Ej: SVR, La Roche-Posay, Avène..."
              />
              {errors.marca && (
                <p style={{marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626'}}>{errors.marca}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="categoria" style={{display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem'}}>
                Categoría *
              </label>
              <input
                type="text"
                id="categoria"
                name="categoria"
                value={formData.categoria}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: `1px solid ${errors.categoria ? '#ef4444' : '#d1d5db'}`,
                  borderRadius: '0.5rem',
                  outline: 'none',
                  fontSize: '1rem'
                }}
                placeholder="Ej: Cuidado facial, Cuidado corporal, Medicamentos, Suplementos..."
              />
              {errors.categoria && (
                <p style={{marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626'}}>{errors.categoria}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="imagen" style={{display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem'}}>
                Imagen del Producto *
              </label>
              <input
                type="file"
                id="imagen"
                name="imagen"
                onChange={handleInputChange}
                accept="image/*"
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: `1px solid ${errors.imagen ? '#ef4444' : '#d1d5db'}`,
                  borderRadius: '0.5rem',
                  outline: 'none',
                  fontSize: '1rem'
                }}
              />
              {errors.imagen && (
                <p style={{marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626'}}>{errors.imagen}</p>
              )}
            </div>
            
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '0.5rem',
                fontWeight: '500',
                color: 'white',
                backgroundColor: loading ? '#9ca3af' : '#2563eb',
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                transition: 'all 0.2s ease'
              }}
            >
              {loading ? (
                <span style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <span style={{
                    display: 'inline-block',
                    width: '1rem',
                    height: '1rem',
                    border: '2px solid #ffffff',
                    borderTop: '2px solid transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    marginRight: '0.5rem'
                  }}></span>
                  Subiendo producto...
                </span>
              ) : (
                '💾 Guardar Producto en Firebase'
              )}
            </button>
          </form>
          
          <div style={{
            marginTop: '2rem',
            padding: '1rem',
            backgroundColor: '#f3f4f6',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            fontSize: '0.875rem',
            color: '#6b7280'
          }}>
            <strong>ℹ️ Información:</strong> Los productos se guardan en la base de datos "farmacia" - colección "productos" y las imágenes en Firebase Storage.
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default App;
