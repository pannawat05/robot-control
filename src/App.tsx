import { useEffect, useRef, useState } from "react";
import mqtt from "mqtt";
import type { MqttClient } from "mqtt";
import "./App.css";

function App() {
  const clientRef = useRef<MqttClient | null>(null);
  const [mode, setMode] = useState("move");
  const [side, setSide] = useState("left");
  const [status, setStatus] = useState("offline");

  useEffect(() => {
    const c = mqtt.connect("ws://YOUR_IP:9001", {
      username: "user1",
      password: "pan0334"
    });

    c.on("connect", () => {
      console.log("MQTT connected");
      setStatus("online");
      c.subscribe("robot/status/#");
    });

    c.on("message", (topic, message) => {
      console.log(topic, message.toString());
    });

    c.on("error", (err) => {
      console.error(err);
      setStatus("error");
    });

    c.on("close", () => setStatus("offline"));

    clientRef.current = c;

    return () => {
      c.end(true);
    };
  }, []);

  const send = (topic: string, payload: string) => {
    const client = clientRef.current;
    if (!client || !client.connected) {
      console.warn("MQTT not connected");
      return;
    }
    client.publish(topic, payload);
  };

  return (
    <div className="container">
      <h1>🤖 Robot Controller</h1>
      <p className="status">Status: {status}</p>

      {/* MODE */}
      <div className="card">
        <div className="row">
          <button className={mode==="move"?"active":""} onClick={()=>setMode("move")}>Move</button>
          <button className={mode==="arm"?"active":""} onClick={()=>setMode("arm")}>Arm</button>
          <button className={mode==="gripper"?"active":""} onClick={()=>setMode("gripper")}>Gripper</button>
        </div>

        {/* SIDE */}
        <div className="row">
          <button className={side==="left"?"active":""} onClick={()=>setSide("left")}>Left</button>
          <button className={side==="right"?"active":""} onClick={()=>setSide("right")}>Right</button>
        </div>
      </div>

      {/* MOVE */}
      {mode === "move" && (
        <div className="card">
          <div className="grid">
            <div></div>
            <button className="control" onClick={() => send("robot/control/move","walk")}>⬆</button>
            <div></div>

            <button className="control" onClick={() => send("robot/control/turn","left")}>⬅</button>
            <button className="control" onClick={() => send("robot/control/move","stop")}>⏹</button>
            <button className="control" onClick={() => send("robot/control/turn","right")}>➡</button>

            <div></div>
            <button className="control" onClick={() => send("robot/control/move","reverse")}>⬇</button>
            <div></div>
          </div>
        </div>
      )}

      {/* ARM */}
      {mode === "arm" && (
        <div className="card">
          <div className="row">
            <button className="big" onClick={() => send("robot/control/arm", `up_${side}`)}>
              ⬆ {side}
            </button>
            <button className="big" onClick={() => send("robot/control/arm", `down_${side}`)}>
              ⬇{side}
            </button>
          </div>
        </div>
      )}

      {/* GRIPPER */}
      {mode === "gripper" && (
        <div className="card">
          <div className="row">
            <button className="big" onClick={() => send("robot/control/gripper", `grab_${side}`)}>
              ✊ Grab {side}
            </button>
            <button className="big" onClick={() => send("robot/control/gripper", `release_${side}`)}>
              🖐 Release {side}
            </button>
          </div>
        </div>
      )}

      {/* ACTION */}
      <div className="card">
        <div className="row">
          <button className="big" onClick={() => send("robot/control/action", "wave")}>
            👋 Wave
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;