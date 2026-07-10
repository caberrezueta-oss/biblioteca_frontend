import { useState } from 'react';
import { Form, Input, Button, Card, AutoComplete, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const [emailOptions, setEmailOptions] = useState<{ value: string; label: string }[]>([
    { value: 'admin@biblioteca.com', label: '📧 admin@biblioteca.com (Administrador)' },
    { value: 'bibliotecario@biblioteca.com', label: '📚 bibliotecario@biblioteca.com (Bibliotecario)' },
  ]);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
      message.success('¡Bienvenido!');
      navigate('/libros');
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  // Buscar coincidencias para el autocompletado
  const handleSearch = (searchText: string) => {
    if (!searchText) {
      setEmailOptions([
        { value: 'admin@biblioteca.com', label: '📧 admin@biblioteca.com (Administrador)' },
        { value: 'bibliotecario@biblioteca.com', label: '📚 bibliotecario@biblioteca.com (Bibliotecario)' },
      ]);
      return;
    }

    // Filtrar opciones que coincidan con lo que escribe
    const filtered = [
      { value: 'admin@biblioteca.com', label: '📧 admin@biblioteca.com (Administrador)' },
      { value: 'bibliotecario@biblioteca.com', label: '📚 bibliotecario@biblioteca.com (Bibliotecario)' },
    ].filter(opt => opt.value.toLowerCase().includes(searchText.toLowerCase()));

    // Si no hay coincidencias, mostrar un mensaje pero permitir escribir libremente
    if (filtered.length === 0) {
      setEmailOptions([{ value: searchText, label: `✏️ Usar "${searchText}"` }]);
    } else {
      setEmailOptions(filtered);
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: '#f0f2f5',
      padding: '20px',
    }}>
      <Card style={{ width: '100%', maxWidth: 400, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 24 }}>Iniciar Sesión</h2>

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="email"
            label="Correo Electrónico"
            rules={[{ required: true, message: 'Ingresa tu correo' }]}
          >
            <AutoComplete
              options={emailOptions}
              onSearch={handleSearch}
              placeholder="Escribe tu correo"
              size="large"
              allowClear
              filterOption={false}
            >
              <Input prefix={<UserOutlined />} />
            </AutoComplete>
          </Form.Item>

          <Form.Item
            name="password"
            label="Contraseña"
            rules={[{ required: true, message: 'Ingresa tu contraseña' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="••••••••" size="large" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block size="large" loading={loading}>
            Iniciar Sesión
          </Button>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
            ¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
}