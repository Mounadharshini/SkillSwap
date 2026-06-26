import React from "react";

function OnlineStatus({ online }) {
  return (
    <span style={{ color: online ? "green" : "gray" }}>
      {online ? "🟢 Online" : "⚫ Offline"}
    </span>
  );
}

export default OnlineStatus;