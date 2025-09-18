import { useEffect, useState } from "react";
import { Button, Input, Modal, Form } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import PostTable from "./PostTable";

import MDEditor from "@uiw/react-md-editor";
import axios from "axios";
import Swal from "sweetalert2";

interface Post {
  id: number;
  title: string;
  content: string;
  img: string;
  date: string;
  status: string;
  isStatus: boolean;
}

const PostManager = () => {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState<string | undefined>("");
  const [title, setTitle] = useState("");
  const [img, setImg] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);

  const fetchPost = async () => {
    try {
      const res = await axios.get("http://localhost:3000/posts");
      setPosts(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchPost();
  }, []);

  const handleAdd = async () => {
    const checkTitle = posts.some((item) => item.title === title);
    if (checkTitle) {
      Swal.fire({
        icon: "error",
        title: "Form có lỗi",
        html: "Tên bài viết đã tồn tại",
      });
      return;
    }
    if (!title.trim() || !img.trim() || !content?.trim()) {
      Swal.fire({
        icon: "error",
        title: "Form có lỗi",
        html: "Vui lòng nhập đủ thông tin",
      });
      return;
    }
    try {
      const newPost = {
        title: title,
        content: content,
        img: img,
        date: new Date().toLocaleDateString(),
        status: "Đã xuất bản",
        isStatus: true,
      };
      const res = await axios.post("http://localhost:3000/posts", newPost);
      setPosts((prev) => [...prev, res.data]);
      Swal.fire({
        icon: "success",
        title: "Thêm thành công",
      });
      setContent("");
      setImg("");
      setTitle("");
    } catch (error) {
      console.log(error);
    }
    setOpen(false);
  };

  const handleSearch = async (value: string) => {
    if (!value.trim()) {
      fetchPost();
      return;
    }

    try {
      const res = await axios.get(
        `http://localhost:3000/posts?title_like=${value}`
      );
      setPosts(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div style={{ padding: 20, paddingLeft: "700px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <Input.Search
          placeholder="Nhập từ khóa tìm kiếm"
          style={{ width: 250 }}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setOpen(true)}
        >
          Thêm mới bài viết
        </Button>
      </div>

      <PostTable posts={posts} setPosts={setPosts} />

      <Modal
        title="Thêm mới bài viết"
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={800}
      >
        <Form layout="vertical">
          <Form.Item label="Tên bài viết" name="title">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </Form.Item>

          <Form.Item label="Hình ảnh" name="img">
            <Input value={img} onChange={(e) => setImg(e.target.value)} />
          </Form.Item>

          <Form.Item label="Nội dung">
            <div className="container">
              <MDEditor value={content} onChange={setContent} />
            </div>
          </Form.Item>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <Button>Làm mới</Button>
            <Button type="primary" onClick={handleAdd}>
              Xuất bản
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default PostManager;
