import { Table, Button, Space, Tag, Modal, Form, Input } from "antd";
import axios from "axios";
import { useState } from "react";
import MDEditor from "@uiw/react-md-editor";

interface Post {
  id: number;
  title: string;
  content: string;
  img: string;
  date: string;
  status: string;
  isStatus: boolean;
}

interface PostTableProps {
  posts: Post[];
  setPosts: React.Dispatch<React.SetStateAction<Post[]>>;
}

const PostTable = ({ posts, setPosts }: PostTableProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [idUpdate, setIdUpdate] = useState<number | null>(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [editPost, setEditPost] = useState<Post | null>(null);
  const [form] = Form.useForm();

  const showModal = (id: number) => {
    setIdUpdate(id);
    setIsModalOpen(true);
  };

  const handleOk = async () => {
    const postUpdate = posts.find((item) => item.id === idUpdate);
    if (!postUpdate) return;

    const newUpdate = {
      isStatus: !postUpdate?.isStatus,
      status:
        postUpdate.status === "Đã xuất bản" ? "Chưa xuất bản" : "Đã xuất bản",
    };

    try {
      await axios.patch(`http://localhost:3000/posts/${idUpdate}`, newUpdate);
      setPosts((prev) =>
        prev.map((post) =>
          post.id === idUpdate ? { ...post, ...newUpdate } : post
        )
      );
    } catch (error) {
      console.log(error);
    }
    setIsModalOpen(false);
    setIdUpdate(null);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setIdUpdate(null);
  };

  const handleUpdate = async (id: number) => {
    try {
      const res = await axios.get(`http://localhost:3000/posts/${id}`);
      setEditPost(res.data);
      form.setFieldsValue(res.data);
      setOpenEdit(true);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSaveUpdate = async () => {
    try {
      const values = await form.validateFields();
      if (!editPost) return;

      const updatedPost = { ...editPost, ...values };

      await axios.put(
        `http://localhost:3000/posts/${editPost.id}`,
        updatedPost
      );

      setPosts((prev) =>
        prev.map((post) => (post.id === editPost.id ? updatedPost : post))
      );

      setOpenEdit(false);
      setEditPost(null);
    } catch (error) {
      console.log(error);
    }
  };

  const columns = [
    { title: "STT", dataIndex: "id", key: "id" },
    { title: "Tiêu đề", dataIndex: "title", key: "title" },
    {
      title: "Hình ảnh",
      dataIndex: "img",
      key: "img",
      render: (url: string) => (
        <img src={url} alt="" style={{ width: 40, borderRadius: 6 }} />
      ),
    },
    { title: "Ngày viết", dataIndex: "date", key: "date" },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status: string) =>
        status === "Đã xuất bản" ? (
          <Tag color="green">Đã xuất bản</Tag>
        ) : (
          <Tag color="orange">Chưa xuất bản</Tag>
        ),
    },
    {
      title: "Chức năng",
      key: "action",
      render: (record: Post) => (
        <Space>
          <Button onClick={() => showModal(record.id)} size="small">
            {record.isStatus ? "Chặn" : "Bỏ chặn"}
          </Button>
          <Button size="small" onClick={() => handleUpdate(record.id)}>
            Sửa
          </Button>
          <Button size="small" danger>
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        dataSource={posts}
        pagination={false}
        rowKey="id"
      />

      <Modal
        title="Xác nhận"
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <p>Bạn có chắc chắn muốn chặn/bỏ chặn bài viết này?</p>
      </Modal>

      <Modal
        title="Sửa bài viết"
        open={openEdit}
        onCancel={() => setOpenEdit(false)}
        footer={null}
        width={800}
      >
        {editPost && (
          <Form layout="vertical" form={form}>
            <Form.Item label="Tên bài viết" name="title">
              <Input />
            </Form.Item>

            <Form.Item label="Hình ảnh" name="img">
              <Input />
            </Form.Item>

            <Form.Item label="Nội dung" name="content">
              <MDEditor
                value={form.getFieldValue("content")}
                onChange={(val) => form.setFieldsValue({ content: val })}
              />
            </Form.Item>

            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}
            >
              <Button onClick={() => setOpenEdit(false)}>Hủy</Button>
              <Button type="primary" onClick={handleSaveUpdate}>
                Lưu
              </Button>
            </div>
          </Form>
        )}
      </Modal>
    </>
  );
};

export default PostTable;
