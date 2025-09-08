import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import { OpenVidu } from 'openvidu-browser';
import { hostname } from "@/Template";
import { useAppSelector } from "@/store/hook";
import axios from "axios"
import "@/css/DM.css"
import sendIcon from "@/assets/icons/send-icon.svg"
import Left from "@/assets/icons/left.svg?react";

const ChatApp: React.FC = () => {
    const location = useLocation();
    const { room_id, friend_name, friend_id } = location.state as { room_id: string, friend_name: string , friend_id: string};
    const my_id = useAppSelector(state => state.auth.userid);
    const [room, setRoom] = useState<string>("");
    const [message, setMessage] = useState<string>("");
    const [messages, setMessages] = useState<string[]>([]);
    const [messages2, setMessages2] = useState<any[]>([]);
    const ovSessionRef = useRef<any>(null);
    const navigate = useNavigate();
    const token = useAppSelector((state) => state.auth.token);

    useEffect(() => {
        axios.get(`${hostname}/api/chat/${friend_id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        .then(res => {
          setMessages2(res.data.data.message_list.reverse());
          const roomId = res.data.data.chat_room_id;
          setRoom(roomId);
        })
        .catch(err => {
          console.log(err);
        });

        return () => {
            if (ovSessionRef.current) {
                ovSessionRef.current.disconnect();
                console.log("OpenVidu session disconnected");
            }
        };
    }, []); 
    
    useEffect(() => {
        if (room) {
            initOpenViduSession(room);
        }
    }, [room]);

    const initOpenViduSession = (roomId: string) => {
        const OV = new OpenVidu();
        const session = OV.initSession();
        ovSessionRef.current = session;

        session.on('signal:chat', (event) => {
            const messageData = JSON.parse(event.data);
            console.log("Received message:", messageData);
            displayMessage(messageData.sender_id, messageData.content, messageData.sender_id === my_id ? "right" : "left", messageData.sent_at);
        });

        // 서버에서 생성된 토큰을 가져와서 연결
        getToken(roomId).then(token => {
            session.connect(token, { clientData: my_id })
                .then(() => {
                    console.log("OpenVidu session connected");
                })
                .catch(error => {
                    console.error("Error connecting to OpenVidu session:", error);
                });
        });
    };

    const getToken = async (roomId: string) => {
        const response = await axios.post(`${hostname}/api/chat/openvidu/token`, { roomId }, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return response.data.data.token;
    };

    const handleSendMessage = () => {
        if (message.trim() === "") return;

        const date = new Date();
        const kstOffset = 9 * 60 * 60 * 1000;
        const timestamp = new Date(date.getTime() + kstOffset).toISOString();

        const messageData = {
            content: message,
            sent_at: timestamp,
            sender_id: my_id,
        };

        ovSessionRef.current.signal({
            data: JSON.stringify(messageData),
            to: [],
            type: 'chat',
        }).then(() => {
            displayMessage(my_id, message, "right", timestamp);
            setMessage("");
        }).catch(error => {
            console.error("Error sending message:", error);
        });

        // 서버로 메시지 저장 API 호출
        axios.post(
            `${hostname}/api/chat`,
            { room_id: room_id, chat_message: message },
            { headers: { Authorization: `Bearer ${token}` } }
        ).catch(err => console.log(err));
    };

    const displayMessage = (sender_id: string, message: string, side: "left" | "right", sent_at: string) => {
        setMessages2(prevMessages => [...prevMessages, { sender_id, message, side, sent_at }]);
    };

    const handleBackClick = () => {
        if (ovSessionRef.current) {
            ovSessionRef.current.disconnect();
            console.log("OpenVidu session disconnected");
        }
        navigate(`/friends/${friend_id}`);
    };

    const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && message) {
            handleSendMessage();
        }
    };

    return (
        <div>
            <div style={{ height: '20px', backgroundColor:"#F5F7FA"}}>{/* friendDetail과 크기 맞추기 위한 div */}</div>
            <div style={{ overflow: 'auto', width: '100%', height: 'calc(100vh - 20px)', background: '#F5F7FA' }}>
                <div style={{padding: '0px 20px 20px 20px'}}>
                    <div className="DMHeader" style={{position: 'absolute', width: 'calc(100% - 40px)'}}>
                        <div style={{position: "absolute", left: "calc(20px - 20px)", top: "calc(50px - 20px)", cursor: "pointer"}}>
                            <Left onClick={handleBackClick} />
                        </div>
                            <div className="friendName">
                            <span><strong>{friend_name}</strong></span>
                        </div>
                        <div style={{width: "40px", height: "40px"}}>
                            {/* friendDetail과 맞추기 위한 div */}
                        </div>
                    </div>
                        <div className="DMBody">
                            <div className="messages">
                                {messages2.slice().reverse().map((msg, index) => (
                                    <div key={index}>
                                        {msg.sender_id == friend_id ?
                                        <div className="leftBox">
                                            <div className="messageLeft">{msg.message}</div>
                                            <div className="sendTime">{msg.sent_at.slice(11, 16)}</div>
                                        </div> :
                                        <div className="rightBox">
                                            <div className="sendTime">{msg.sent_at.slice(11, 16)}</div>
                                            <div className="messageRight">{msg.message}</div>
                                        </div>
                                        }
                                    </div>
                                ))}
                            </div>
                        </div>
                </div>
                <div className="DMFooter">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="메시지를 입력하세요. (최대 255자)"
                        onKeyUp={handleKeyUp}
                        maxLength={254}
                    />&nbsp;&nbsp;&nbsp;
                    {message ? <img src={sendIcon} alt="전송버튼" onClick={handleSendMessage} /> : null}
                </div>
            </div>
        </div>
    );
};

export default ChatApp;
