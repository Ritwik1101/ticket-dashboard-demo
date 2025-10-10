import React, { useEffect, useState, useRef } from "react";
import Projects from "./Projects";
import axios from "axios";
import { useStore } from "../store";
import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
import "../dashb.css";

export default function Dashboard() {
  const email = useStore((s) => s.email);
  const [selProject, setSelProject] = useState<number | null>(null);
  const [tickets, setTickets] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const wsRef = useRef<WebSocket | null>(null);
  const pushActivity = useStore((s) => s.pushActivity);
  const showUserInfo = useStore((s) => s.showUserInfo);

  // fetch tickets
  const fetchTickets = async (projectId: number) => {
    const r = await axios.get(`https://ticket-dashboard-demo.onrender.com/projects/${projectId}/tickets`);
    setTickets(r.data);
  };

  // create ticket
  const createTicket = async () => {
    if (!selProject || !title) return;
    await axios.post(`https://ticket-dashboard-demo.onrender.com/projects/${selProject}/tickets`, {
      title,
      description: "",
    });
    setTitle("");
    fetchTickets(selProject);
  };

  // update ticket
  const updateTicket = async (t: any) => {
    await axios.put(`https://ticket-dashboard-demo.onrender.com/tickets/${t.id}`, {
      title: t.title,
      description: t.description,
      status: t.status,
      order: t.order,
    });
    fetchTickets(selProject!);
  };

  // WebSocket connect
  useEffect(() => {
    if (!email) return;
    const ws = new WebSocket("wss://ticket-dashboard-demo.onrender.com/ws" + encodeURIComponent(email));
    ws.onopen = () => console.log("WebSocket connected");
    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        pushActivity(data);
      } catch (e) {
        console.error(e);
      }
    };
    wsRef.current = ws;
    return () => ws.close();
  }, [email]);

  // load project tickets
  useEffect(() => {
    if (!selProject) return;
    fetchTickets(selProject);
  }, [selProject]);

  // handle drag
  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;
    const reordered = Array.from(tickets);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    setTickets(reordered);
    // update order
    reordered.forEach((t, idx) => (t.order = idx));
    await axios.put(`https://ticket-dashboard-demo.onrender.com/tickets/${moved.id}`, moved);
  };

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <Projects onSelect={(id) => setSelProject(id)} />
        <h4>Activities</h4>
        <ActivityList />
      </div>

      <div className="main-content">
        <div className="header">
          <h2>Project: {selProject ?? "— select a project"}</h2>
          <SuperToggle />
        </div>

        {selProject && (
          <>
            <div className="ticket-input">
              <input
                placeholder="Ticket title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <button onClick={createTicket}>Add Ticket</button>
            </div>

            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="tickets">
                {(provided) => (
                  <ul
                    className="ticket-list"
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                  >
                    {tickets.map((t, index) => (
                      <Draggable key={t.id} draggableId={String(t.id)} index={index}>
                        {(provided) => (
                          <li
                            className="ticket"
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                          >
                            <input
                              value={t.title}
                              onChange={(e) => {
                                t.title = e.target.value;
                                setTickets([...tickets]);
                              }}
                            />
                            <button onClick={() => updateTicket(t)}>Save</button>
                            {showUserInfo && (
                              <small>
                                {" "}
                                Created: {t.created_by ?? "—"} | Updated:{" "}
                                {t.updated_by ?? "—"}
                              </small>
                            )}
                          </li>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </ul>
                )}
              </Droppable>
            </DragDropContext>
          </>
        )}
      </div>
    </div>
  );
}

function SuperToggle() {
  const showUserInfo = useStore((s) => s.showUserInfo);
  const setShow = useStore((s) => s.setShowUserInfo);
  const toggle = () => {
    if (!showUserInfo) {
      const ok = prompt("Enter super password (demo: secret123)");
      if (ok === "secret123") setShow(true);
      else alert("Wrong password");
    } else setShow(false);
  };
  return (
    <button className="super-btn" onClick={toggle}>
      {showUserInfo ? "Hide user info" : "Show user info (super)"}
    </button>
  );
}

function ActivityList() {
  const activities = useStore((s) => s.activities);
  return (
    <ul className="activity-list">
      {activities.map((a, i) => (
        <li key={i}>{JSON.stringify(a)}</li>
      ))}
    </ul>
  );
}
