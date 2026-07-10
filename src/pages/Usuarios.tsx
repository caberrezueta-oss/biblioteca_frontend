import { useEffect, useState } from 'react';
import { Table, Select, Button, Popconfirm, Tag, Spin, message, Typography } from 'antd';
import { VscTrash } from 'react-icons/vsc';
import { useAuth } from '../context/AuthContext';
import { getUsers, updateUserRole, deleteUser, type AppUser } from '../services/api';

const { Title } = Typography;

export default function Usuarios() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Regla de negocio: admin y subadmin pueden gestionar roles; solo admin puede eliminar usuarios
  const esAdminOSubadmin = ['admin', 'subadmin'].includes(currentUser?.rol || '');
  const esAdmin = currentUser?.rol === 'admin';

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsers();
      setUsers(data);
    } catch {
      message.error('Error al cargar la lista de usuarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleRoleChange = async (id: number, nuevoRol: string) => {
    try {
      await updateUserRole(id, nuevoRol);
      message.success('Rol de usuario actualizado con éxito');
      loadUsers();
    } catch {
      message.error('No se pudo actualizar el rol del usuario');
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (id === currentUser?.id) {
      message.error('No puedes eliminarte a ti mismo de la sesión activa.');
      return;
    }
    try {
      await deleteUser(id);
      message.success('Usuario eliminado de la base de datos');
      loadUsers();
    } catch {
      message.error('Error al eliminar el usuario');
    }
  };

  // Listado oficial de los 6 roles requeridos en la pizarra (coincide exactamente con el backend)
  const opcionesRoles = [
    { value: 'admin', label: 'Administrador' },
    { value: 'subadmin', label: 'Subadmin' },
    { value: 'bibliotecario', label: 'Bibliotecario' },
    { value: 'profesor', label: 'Profesor (Préstamo Gratis)' },
    { value: 'estudiante', label: 'Estudiante (50% Descuento)' },
    { value: 'cliente', label: 'Cliente (Límite 10 días)' },
  ];

  const getColoresRol = (rol: string) => {
    switch (rol?.toLowerCase()) {
      case 'admin': return 'magenta';
      case 'subadmin': return 'purple';
      case 'bibliotecario': return 'cyan';
      case 'profesor': return 'green';
      case 'estudiante': return 'orange';
      default: return 'blue'; // cliente / user genérico
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      align: 'center' as const,
    },
    {
      title: 'Nombre Completo',
      dataIndex: 'nombre',
      key: 'nombre',
      ellipsis: true,
      render: (text: string) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: 'Correo Electrónico',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true,
    },
    {
      title: 'Rol Asignado',
      dataIndex: 'rol',
      key: 'rol',
      width: 160,
      render: (rol: string) => (
        <Tag color={getColoresRol(rol)} style={{ textTransform: 'uppercase', fontWeight: 600 }}>
          {rol || 'Sin Rol'}
        </Tag>
      ),
    },
    esAdminOSubadmin && {
      title: 'Modificar Permisos de Acceso',
      key: 'cambiarRol',
      width: 280,
      render: (_: unknown, record: AppUser) => (
        <Select
          style={{ width: '100%' }}
          placeholder="Asignar nuevo rol"
          defaultValue={record.rol}
          disabled={record.id === currentUser?.id}
          onChange={(value) => handleRoleChange(record.id, value)}
          options={opcionesRoles}
        />
      ),
    },
    esAdmin && {
      title: 'Acciones',
      key: 'acciones',
      width: 100,
      align: 'center' as const,
      render: (_: unknown, record: AppUser) => (
        <Popconfirm
          title="¿Estás seguro de dar de baja a este usuario?"
          onConfirm={() => handleDeleteUser(record.id)}
          disabled={record.id === currentUser?.id}
          okText="Sí, Eliminar"
          cancelText="No"
        >
          <Button
            icon={<VscTrash style={{ fontSize: '16px' }} />}
            danger
            type="text"
            disabled={record.id === currentUser?.id}
          />
        </Popconfirm>
      ),
    },
  ].filter(Boolean) as any;

  return (
    <div style={{ padding: '8px' }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0, fontSize: '24px', fontWeight: 600 }}>
          Control de Acceso y Usuarios
        </Title>
        <p style={{ margin: 0, color: '#8c8c8c' }}>
          Configuración global de privilegios, roles del sistema y asignación de reglas de negocio
        </p>
      </div>

      {loading ? (
        <Spin size="large" style={{ display: 'block', margin: '40px auto' }} />
      ) : (
        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          pagination={{ pageSize: 8, showTotal: (total) => `Total: ${total} usuarios registrados` }}
          style={{ background: '#fff', borderRadius: 8, overflow: 'hidden' }}
        />
      )}
    </div>
  );
}