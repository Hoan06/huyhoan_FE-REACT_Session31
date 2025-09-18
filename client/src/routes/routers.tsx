import { createBrowserRouter } from "react-router-dom";
import PostManager from "../components/PostManager";

export const routers = createBrowserRouter([
  { path: "/list-post", element: <PostManager /> },
]);
