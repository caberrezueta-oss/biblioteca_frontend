import { useState } from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { VscLock, VscMail } from 'react-icons/vsc';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const { Title } = Typography;

interface LoginFormValues {
  email: string;
  password: string;
}

export default function Login() {
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values: LoginFormValues) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
      message.success('Bienvenido');
      navigate('/');
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <Card style={{ width: 380 }}>
        <Title level={3} style={{ textAlign: 'center', marginBottom: 24 }}>
          Biblioteca - Iniciar sesión
        </Title>
        <Form layout="vertical" onFinish={onFinish} disabled={loading}>
          <Form.Item
            label="Correo"
            name="email"
            rules={[
              { required: true, message: 'El correo es obligatorio' },
              { type: 'email', message: 'Formato de correo inválido' },
            ]}
          >
            <Input prefix={<VscMail />} placeholder="admin@biblioteca.com" />
          </Form.Item>

          <Form.Item
            label="Contraseña"
            name="password"
            rules={[{ required: true, message: 'La contraseña es obligatoria' }]}
          >
            <Input.Password prefix={<VscLock />} placeholder="••••••••" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              Ingresar
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}