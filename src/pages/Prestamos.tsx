import { useState, useMemo, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Tag, message, Card, Tooltip, Segmented } from 'antd';
import { useAuth } from '../context/AuthContext';
import { useLibros } from '../context/LibrosContext';
import { getLoans, createLoan, returnLoan } from '../services/api';
import type { Loan } from '../services/api';

export default function Prestamos() {
  const { user } = useAuth();
  const { libros, recargarLibros } = useLibros();

  const [prestamos, setPrestamos] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState<'Todos' | 'Activos' | 'Devueltos'>('Todos');
  const [form] = Form.useForm();

  const cargarPrestamos = async () => {
    setLoading(true);
    try {
      const data = await getLoans();
      setPrestamos(data);
    } catch (error) {
      message.error('Error al cargar los préstamos');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarPrestamos();
  }, []);

  const misPrestamosActivos = useMemo(
    () => prestamos.filter((p) => p.user.id === user?.id && p.estado === 'active').length,
    [prestamos, user]
  );

  const prestamosFiltrados = useMemo(() => {
    if (filtroEstado === 'Activos') return prestamos.filter((p) => p.estado === 'active');
    if (filtroEstado === 'Devueltos') return prestamos.filter((p) => p.estado === 'returned');
    return prestamos;
  }, [prestamos, filtroEstado]);

  const librosDisponibles = libros.filter((l) => l.disponible);

  const handleRegistrarPrestamo = async (valores: any) => {
    if (!user) return;
    setSubmitting(true);
    try {
      await createLoan({
        userId: user.id,
        bookId: valores.libroId,
        documentoEntregado: valores.cedulaGarantia,
      });

      message.success('¡Préstamo registrado exitosamente!');
      setIsModalOpen(false);
      form.resetFields();

      await cargarPrestamos();
      await recargarLibros();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Error al registrar el préstamo');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDevolucion = async (id: number) => {
    try {
      await returnLoan(id);
      message.success('Libro devuelto exitosamente');
      await cargarPrestamos();
      await recargarLibros();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Error al devolver el libro');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 70 },
    {
      title: 'Usuario',
      dataIndex: ['user', 'nombre'],
      key: 'usuario',
      render: (nombre: string, record: Loan) => (
        <span>{nombre} <Tag color="blue">{record.user.rol.toUpperCase()}</Tag></span>
      ),
    },
    {
      title: 'Libro',
      dataIndex: ['book', 'titulo'],
      key: 'libro',
      render: (titulo: string, record: Loan) => (
        <span>{titulo} <Tag color="purple">{record.book.codigo}</Tag></span>
      ),
    },
    {
      title: 'Documento',
      dataIndex: 'documentoEntregado',
      key: 'documento',
      render: (doc: string) => doc || 'No especificado',
    },
    {
      title: 'Costo',
      dataIndex: 'costoBase',
      key: 'costo',
      render: (costo: number) => `$${Number(costo ?? 0).toFixed(2)}`,
    },
    {
      title: 'F. Préstamo',
      dataIndex: 'fechaPrestamo',
      key: 'fechaPrestamo',
      render: (fecha: string) => new Date(fecha).toLocaleDateString('es-ES'),
    },
    {
      title: 'F. Devolución',
      dataIndex: 'fechaDevolucion',
      key: 'fechaDevolucion',
      render: (fecha: string | null) => (fecha ? new Date(fecha).toLocaleDateString('es-ES') : 'Pendiente'),
    },
    {
      title: 'Multa',
      dataIndex: 'multaAcumulada',
      key: 'multa',
      render: (multa: number) => (Number(multa) > 0 ? `$${Number(multa).toFixed(2)}` : '$0.00'),
    },
    {
      title: 'Estado',
      dataIndex: 'estado',
      key: 'estado',
      render: (estado: string) => (
        <Tag color={estado === 'active' ? 'gold' : 'green'}>
          {estado === 'active' ? '⏳ Activo' : '✅ Devuelto'}
        </Tag>
      ),
    },
    {
      title: 'Acciones',
      key: 'acciones',
      render: (_: any, record: Loan) => {
        const esPersonalBiblioteca = ['admin', 'subadmin', 'bibliotecario'].includes(user?.rol || '');
        const esDueno = record.user.id === user?.id;
        const puedeDevolver = esDueno || esPersonalBiblioteca;

        return (
          record.estado === 'active' &&
          puedeDevolver && (
            <Button size="small" onClick={() => handleDevolucion(record.id)} type="primary">
              Devolver
            </Button>
          )
        );
      },
    },
  ];

  const limiteAlcanzado = misPrestamosActivos >= 3;

  // ✅ RETURN MEJORADO CON OVERFLOW Y FLEX
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          flexWrap: 'wrap',
          gap: '16px',
          flexShrink: 0,
        }}
      >
        <h2 style={{ margin: 0 }}>Historial de Préstamos</h2>
        <Tooltip title={limiteAlcanzado ? 'Ya tienes 3 préstamos activos, el máximo permitido' : ''}>
          <Button
            type="primary"
            onClick={() => setIsModalOpen(true)}
            size="large"
            disabled={limiteAlcanzado}
          >
            + Nuevo préstamo
          </Button>
        </Tooltip>
      </div>

      <div style={{ marginBottom: 16, flexShrink: 0 }}>
        <Segmented
          value={filtroEstado}
          onChange={(value) => setFiltroEstado(value as 'Todos' | 'Activos' | 'Devueltos')}
          options={['Todos', 'Activos', 'Devueltos']}
        />
      </div>

      <Card
        style={{
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
        styles={{ body: { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', padding: 16 } }}
      >
        <Table
          dataSource={prestamosFiltrados}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 5, showSizeChanger: true }}
          scroll={{ x: 'max-content', y: 'calc(100% - 110px)' }}
          size="middle"
        />
      </Card>

      <Modal
        title="Registrar Préstamo"
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        destroyOnClose
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleRegistrarPrestamo} disabled={submitting}>
          <Form.Item
            name="libroId"
            label="Libro de la Biblioteca"
            rules={[{ required: true, message: 'Selecciona un libro' }]}
          >
            <Select
              placeholder="Selecciona un libro disponible"
              style={{ width: '100%' }}
              showSearch
              optionFilterProp="children"
              size="large"
              notFoundContent="No hay libros disponibles"
              options={librosDisponibles.map((l) => ({
                value: l.id,
                label: `[${l.codigo}] ${l.titulo} - ${l.autor}`,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="cedulaGarantia"
            label="Cédula de garantía"
            rules={[
              { required: true, message: 'Ingresa la cédula' },
              { pattern: /^\d{10}$/, message: 'Debe tener exactamente 10 dígitos numéricos' },
            ]}
          >
            <Input
              placeholder="Ej. 1234567890"
              maxLength={10}
              size="large"
              onChange={(e) => {
                const soloNumeros = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
                form.setFieldValue('cedulaGarantia', soloNumeros);
              }}
            />
          </Form.Item>

          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            Confirmar y Registrar Préstamo
          </Button>
        </Form>
      </Modal>
    </div>
  );
}