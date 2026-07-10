import { useState } from 'react';
import { Form, Input, Button, Card, Select, message } from 'antd';
import { UserOutlined, MailOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await register(values.nombre, values.email, values.password, values.rol);
      message.success('¡Registro exitoso! Ya puedes iniciar sesión.');
      navigate('/login');
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Error al registrar');
    } finally {
      setLoading(false);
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
      <Card style={{ width: '100%', maxWidth: 420, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 24 }}>Registro de Usuario</h2>

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="nombre"
            label="Nombre Completo"
            rules={[
              { required: true, message: 'Ingresa tu nombre' },
              { pattern: /^[A-Za-záéíóúñÑ\s]+$/, message: 'Solo letras y espacios' }
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="Ej. Juan Pérez" size="large" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Correo Electrónico"
            rules={[
              { required: true, message: 'Ingresa tu email' },
              { type: 'email', message: 'Email inválido' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="ejemplo@correo.com" size="large" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Contraseña"
            rules={[
              { required: true, message: 'Ingresa tu contraseña' },
              { min: 6, message: 'Mínimo 6 caracteres' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="••••••••" size="large" />
          </Form.Item>

          <Form.Item
            name="rol"
            label="Tipo de Usuario"
            rules={[{ required: true, message: 'Selecciona tu rol' }]}
          >
            <Select placeholder="Selecciona tu rol" size="large">
              <Select.Option value="estudiante">📚 Estudiante (50% descuento)</Select.Option>
              <Select.Option value="profesor">👨‍🏫 Profesor (préstamos gratis)</Select.Option>
              <Select.Option value="cliente">👤 Cliente general</Select.Option>
            </Select>
          </Form.Item>

          <Button type="primary" htmlType="submit" block size="large" loading={loading}>
            Registrarse
          </Button>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
}