import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useDispatch, useSelector } from "react-redux";
import { addFeed } from "../utils/feedSlice";
import { useEffect, useState } from "react";
import UserCard from "./UserCard";

const Feed = () => {
  const feed = useSelector((store) => store.feed);
  const dispatch = useDispatch();
  const [feedError, setFeedError] = useState("");

  const getFeed = async () => {
    if (feed) return;
    try {
      setFeedError("");
      const res = await axios.get(BASE_URL + "/feed", {
        withCredentials: true,
      });
      dispatch(addFeed(res?.data?.data));
    } catch (err) {
      setFeedError(
        "Unable to load feed. Please login again or make sure backend is running."
      );
      console.error(err);
    }
  };

  useEffect(() => {
    getFeed();
  }, []);
  if (feedError) {
    return <h1 className="flex justify-center my-10 text-red-400">{feedError}</h1>;
  }

  if (!feed) return <h1 className="flex justify-center my-10">Loading feed...</h1>;

  if (feed.length <= 0)
    return <h1 className="flex justify-center my-10">No new users founds!</h1>;

  return (
    feed && (
      <div className="flex justify-center my-10">
        <UserCard user={feed[0]} />
      </div>
    )
  );
};
export default Feed;
