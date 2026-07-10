import { useState } from 'react';
import { Table, Button, Input, Space, Tag, message, Modal, Form, InputNumber, Spin } from 'antd';
import { PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined, DatabaseOutlined } from '@ant-design/icons';
import { useLibros } from '../context/LibrosContext';
import { useAuth } from '../context/AuthContext';
import type { Libro } from '../context/LibrosContext';

export default function Libros() {
  const { libros, loading, agregarLibro, editarLibro, eliminarLibro, poblarLibros } = useLibros();
  const { user } = useAuth();
  const puedeGestionar = user?.rol === 'admin' || user?.rol === 'bibliotecario';

  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingLibro, setEditingLibro] = useState<Libro | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [poblando, setPoblando] = useState(false);
  const [form] = Form.useForm();

  const filteredLibros = libros.filter((libro) => {
    const busqueda = searchText.toLowerCase();
    return (
      libro.titulo.toLowerCase().includes(busqueda) ||
      libro.autor.toLowerCase().includes(busqueda) ||
      libro.editorial.toLowerCase().includes(busqueda) ||
      libro.codigo.toLowerCase().includes(busqueda) ||
      String(libro.anioPublicacion).includes(busqueda)
    );
  });

  const columns = [
    { title: 'Código', dataIndex: 'codigo', key: 'codigo', width: 90, ellipsis: true },
    { title: 'Título', dataIndex: 'titulo', key: 'titulo', width: 180, ellipsis: true },
    { title: 'Autor', dataIndex: 'autor', key: 'autor', width: 150, ellipsis: true },
    { title: 'Editorial', dataIndex: 'editorial', key: 'editorial', width: 130, ellipsis: true },
    { title: 'Género', dataIndex: 'genero', key: 'genero', width: 110, ellipsis: true },
    { title: 'Año', dataIndex: 'anioPublicacion', key: 'anioPublicacion', width: 70 },
    {
      title: 'Disponibilidad',
      dataIndex: 'disponible',
      key: 'disponible',
      width: 120,
      render: (disp: boolean) => (
        <Tag color={disp ? 'green' : 'red'}>{disp ? 'Disponible' : 'Prestado'}</Tag>
      ),
    },
    ...(puedeGestionar
      ? [{
          title: 'Acciones',
          key: 'acciones',
          width: 180,
          render: (_: any, record: Libro) => (
            <Space>
              <Button
                icon={<EditOutlined />}
                type="primary"
                size="small"
                onClick={() => {
                  setEditingLibro(record);
                  form.setFieldsValue(record);
                  setModalVisible(true);
                }}
              >
                Editar
              </Button>
              <Button
                icon={<DeleteOutlined />}
                danger
                size="small"
                onClick={async () => {
                  try {
                    await eliminarLibro(record.id);
                    message.success('Libro eliminado');
                  } catch {
                    message.error('Error al eliminar el libro');
                  }
                }}
              >
                Eliminar
              </Button>
            </Space>
          ),
        }]
      : []),
  ];

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      if (editingLibro) {
        await editarLibro(editingLibro.id, values);
        message.success('Libro actualizado');
      } else {
        await agregarLibro({ ...values, disponible: true });
        message.success('Libro agregado');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingLibro(null);
    } catch {
      message.error('Error al guardar el libro');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePoblar = async () => {
    setPoblando(true);
    try {
      await poblarLibros();
      message.success('Libros de prueba cargados');
    } catch {
      message.error('Error al poblar los libros');
    } finally {
      setPoblando(false);
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2>Catálogo de Libros</h2>
        {puedeGestionar && (
          <Space>
            <Button icon={<DatabaseOutlined />} onClick={handlePoblar} loading={poblando}>
              Poblar 100 libros (prueba)
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingLibro(null);
                form.resetFields();
                setModalVisible(true);
              }}
            >
              Agregar libro
            </Button>
          </Space>
        )}
      </div>

      <Input
        placeholder="Buscar por título, autor, editorial, año o código interno..."
        prefix={<SearchOutlined />}
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        style={{ marginBottom: 16, maxWidth: 400 }}
      />

      {loading ? (
        <Spin size="large" style={{ display: 'block', margin: '40px auto' }} />
      ) : (
        <Table
          dataSource={filteredLibros}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1000, y: 'calc(100vh - 380px)' }}
          summary={(data) => (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={7}>
                <strong>Total: {data.length} libros</strong>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )}
        />
      )}

      {puedeGestionar && (
        <Modal
          title={editingLibro ? 'Editar libro' : 'Agregar libro'}
          open={modalVisible}
          onCancel={() => setModalVisible(false)}
          footer={null}
          destroyOnClose
        >
          {/* ✅ FORM ACTUALIZADO CON VALIDACIONES EN TIEMPO REAL */}
          <Form form={form} layout="vertical" onFinish={handleSubmit} disabled={submitting}>
            <Form.Item
              name="codigo"
              label="Código"
              rules={[{ required: true, message: 'Ingresa el código' }]}
            >
              <Input placeholder="Ej: LIB-101" />
            </Form.Item>
            <Form.Item
              name="titulo"
              label="Título"
              rules={[
                { required: true, message: 'Ingresa el título' },
                { pattern: /^[A-Za-záéíóúñÑ\s]+$/, message: 'Solo letras y espacios' }
              ]}
            >
              <Input
                onChange={(e) => {
                  const soloLetras = e.target.value.replace(/[^A-Za-záéíóúñÑ\s]/g, '');
                  form.setFieldValue('titulo', soloLetras);
                }}
              />
            </Form.Item>
            <Form.Item
              name="autor"
              label="Autor"
              rules={[
                { required: true, message: 'Ingresa el autor' },
                { pattern: /^[A-Za-záéíóúñÑ\s]+$/, message: 'Solo letras y espacios' }
              ]}
            >
              <Input
                onChange={(e) => {
                  const soloLetras = e.target.value.replace(/[^A-Za-záéíóúñÑ\s]/g, '');
                  form.setFieldValue('autor', soloLetras);
                }}
              />
            </Form.Item>
            <Form.Item
              name="editorial"
              label="Editorial"
              rules={[
                { required: true, message: 'Ingresa la editorial' },
                { pattern: /^[A-Za-záéíóúñÑ\s]+$/, message: 'Solo letras y espacios' }
              ]}
            >
              <Input
                onChange={(e) => {
                  const soloLetras = e.target.value.replace(/[^A-Za-záéíóúñÑ\s]/g, '');
                  form.setFieldValue('editorial', soloLetras);
                }}
              />
            </Form.Item>
            <Form.Item
              name="genero"
              label="Género"
              rules={[
                { required: true, message: 'Ingresa el género' },
                { pattern: /^[A-Za-záéíóúñÑ\s]+$/, message: 'Solo letras y espacios' }
              ]}
            >
              <Input
                onChange={(e) => {
                  const soloLetras = e.target.value.replace(/[^A-Za-záéíóúñÑ\s]/g, '');
                  form.setFieldValue('genero', soloLetras);
                }}
              />
            </Form.Item>
            <Form.Item
              name="anioPublicacion"
              label="Año"
              rules={[
                { required: true, message: 'Ingresa el año' },
                { pattern: /^\d{4}$/, message: 'Debe tener exactamente 4 dígitos' }
              ]}
            >
              <Input
                maxLength={4}
                placeholder="Ej: 1999"
                onChange={(e) => {
                  const soloNumeros = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
                  form.setFieldValue('anioPublicacion', soloNumeros);
                }}
              />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={submitting}>
              {editingLibro ? 'Actualizar' : 'Agregar'}
            </Button>
          </Form>
        </Modal>
      )}
    </div>
  );
}