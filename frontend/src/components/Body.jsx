import { Outlet, useLocation, useNavigate } from "react-router-dom";
import NavBar from "./NavBar";
import Footer from "./Footer";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useDispatch, useSelector } from "react-redux";
import { addUser, removeUser } from "../utils/userSlice";
import { useEffect, useState } from "react";

const Body = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const userData = useSelector((store) => store.user);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const fetchUser = async () => {
    if (userData) {
      setIsAuthLoading(false);
      return;
    }
    try {
      const res = await axios.get(BASE_URL + "/profile/view", {
        withCredentials: true,
      });
      dispatch(addUser(res.data));
    } catch (err) {
      const statusCode = err?.response?.status;
      if (statusCode === 401) {
        dispatch(removeUser());
        navigate("/login");
      }
      console.error(err);
    } finally {
      setIsAuthLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [location.pathname]);

  return (
    <div>
      <NavBar />
      {isAuthLoading && !userData && location.pathname !== "/login" ? (
        <div className="flex justify-center my-10">Loading...</div>
      ) : (
        <Outlet />
      )}
      <Footer />
    </div>
  );
};
export default Body;
