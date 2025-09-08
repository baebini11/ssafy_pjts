import React, { useEffect, useRef, useState, useCallback } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import { OpenVidu } from 'openvidu-browser';
import { hostname } from "@/Template";
import { useAppSelector, useAppDispatch } from "@/store/hook";
import axios from "axios"
import "@/css/DM.css"
import sendIcon from "@/assets/icons/send-icon.svg"
import Left from "@/assets/icons/left.svg?react";

const ChatApp: React.FC = () => {
    const location = useLocation();
    const [inputCnt, setInputCnt] = useState(0);
    const { room_id, friend_name, friend_id } = location.state as { room_id: string, friend_name: string , friend_id: string};
    const my_id = useAppSelector(state => state.auth.userid);
    const [room, setRoom] = useState<string>("");
    const [message, setMessage] = useState<string>("");
    const [messages, setMessages] = useState<string[]>([]);
    const [messages2, setMessages2] = useState<any[]>([]);
    const ovSessionRef = useRef<any>(null);
    const navigate = useNavigate();
    const token = useAppSelector((state) => state.auth.token);
    // for pagination
    const [isConnected, setIsConnected] = useState<boolean>(false); // 연결 상태 추적 변수
    const [page, setPage] = useState<number>(0);
    const [messageNum, setMessageNum] = useState<number>(0);
    const [hasMore, setHasMore] = useState<boolean>(true);
    const [firstload, setFirstLoad] = useState<boolean>(true);
    const observer = useRef<IntersectionObserver | null>(null);
    const dispatch = useAppDispatch();
    const [isLoading, setIsLoading] = useState(false);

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
          setMessageNum(res.data.data.message_list.length);
          setFirstLoad(false);
        })
        .catch(err => {
          console.log(err);
        });

        return () => {
            if (ovSessionRef.current) {

                 // 서버로 사용자 나감 알리기
                 axios.post(`${hostname}/api/chat/${room_id}/disconnect`, { user_id: my_id }, {
                    headers: { Authorization: `Bearer ${token}` },
                }).then(() => {
                    ovSessionRef.current.disconnect();
                    console.log("OpenVidu session disconnected");
                }).catch(err => console.log(err));

            }
        };
    }, []); 

    useEffect(() => {
        if(!firstload){
            // console.log(page + " 페이지 로딩");
            if (!isLoading && hasMore) { // 이미 로딩 중이거나 더 로드할 게 없으면 실행 안 함
                setIsLoading(true);
                axios.get(`${hostname}/api/chat/${friend_id}?page=${page}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })
                .then(res => {
                    const newMessages = res.data.data.message_list.reverse();
                    setMessages2(prevMessages => [...newMessages, ...prevMessages]);
                    setMessageNum(prevNum => prevNum + newMessages.length);
                    if (newMessages.length < 20) {
                        setHasMore(false);
                    }
                })
                .catch(err => {
                    console.log(err);
                })
                .finally(() => {
                    setIsLoading(false);
                });
            }
        }
    }, [page]);
    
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
            // console.log("Received message:", messageData);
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
        // console.log("getToken -  my_id"+  my_id + ", room_id:" + room_id)
        const response = await axios.post(`${hostname}/api/chat/${room_id}/join`, {}, {
            headers: { Authorization: `Bearer ${token}` },
        });

        // console.log("getToken: " +  response.data.data.token);
        return response.data.data.token;
    };

    const handleSendMessage = () => {
        if (message.trim() === "") return;
        if(inputCnt > 255) {
            alert("255자 이내로 작성해주세요")
        } else{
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
                // displayMessage(my_id, message, "right", timestamp);
                setMessage("");
                setInputCnt(0);
            }).catch(error => {
                console.error("Error sending message:", error);
            });
    
            // 서버로 메시지 저장 API 호출
            axios.post(
                `${hostname}/api/chat`,
                { room_id: room_id, chat_message: message },
                { headers: { Authorization: `Bearer ${token}` } }
            ).catch(err => console.log(err));
        }
    };

    const displayMessage = (sender_id: string, message: string, side: "left" | "right", sent_at: string) => {
        setMessages2(prevMessages => [...prevMessages, { sender_id, message, side, sent_at }]);
    };

    const handleBackClick = () => {
        if (ovSessionRef.current) {
            // 서버로 사용자 나감 알리기
            axios.post(`${hostname}/api/chat/${room_id}/disconnect`, {}, {
                headers: { Authorization: `Bearer ${token}` },
            }).then(() => {
                ovSessionRef.current.disconnect();
                console.log("OpenVidu session disconnected");
            }).catch(err => console.log(err));
        } 
        navigate(`/friends/${friend_id}`);
    };

    const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && message) {
            handleSendMessage();
        }
    };

    const setMessageContent = (data: React.SetStateAction<string>) => {
        setMessage(data)
        setInputCnt(data.length)
      }

    const firstMessageElementRef = useCallback((node: Element) => {
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore && !isLoading) { // 로딩 중이 아닐 때만 실행
                setPage(prevPage => prevPage + 1);
            }
        });
        if (node) observer.current.observe(node);
    }, [hasMore, isLoading]);

    return (
        <div>
            <div style={{ height: '20px', backgroundColor:"#F5F7FA"}}>{/* friendDetail과 크기 맞추기 위한 div */}</div>
            <div style={{ overflow: 'auto', width: '100%', height: 'calc(100vh - 20px)', background: '#F5F7FA' }}>
                <div style={{padding: '0px 20px 20px 20px'}}>
                    <div className="DMHeader" style={{position: 'absolute', width: 'calc(100% - 40px)'}}>
                        <div style={{position: "absolute", left: "calc(20px - 20px)", top: "calc(50px - 20px)", cursor: "pointer"}}>
                            <Left onClick={handleBackClick} />
                        </div>
                            <div className="DMFriendName">
                            <span><strong>{friend_name}</strong></span>
                        </div>
                    </div>
                        <div className="DMBody">
                        <div className="messages">
                                {messages2.slice().reverse().map((msg, index) => (
                                    <div key={index}>
                                        {index === messageNum - 1 ? (
                                            // 첫 번째 메시지에 ref 추가
                                            <div ref={firstMessageElementRef}>
                                                {msg.sender_id == friend_id ? (
                                                    <div className="leftBox">
                                                        <div className="messageLeft">{msg.message}</div>
                                                        <div className="sendTime">{msg.sent_at.slice(11, 16)}</div>
                                                    </div>
                                                ) : (
                                                    <div className="rightBox">
                                                        <div className="sendTime">{msg.sent_at.slice(11, 16)}</div>
                                                        <div className="messageRight">{msg.message}</div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div>
                                                {msg.sender_id == friend_id ? (
                                                    <div className="leftBox">
                                                        <div className="messageLeft">{msg.message}</div>
                                                        <div className="sendTime">{msg.sent_at.slice(11, 16)}</div>
                                                    </div>
                                                ) : (
                                                    <div className="rightBox">
                                                        <div className="sendTime">{msg.sent_at.slice(11, 16)}</div>
                                                        <div className="messageRight">{msg.message}</div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                </div>
                <div className="DMFooter">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessageContent(e.target.value)}
                        placeholder="메시지를 입력하세요."
                        onKeyUp={handleKeyUp}
                        maxLength={254}
                    />
                    <div className="chatItems">
                        <div>{inputCnt} / 255</div>
                        <div style={{width:"44px", height:"44px"}}>
                        {message ? <img src={sendIcon} alt="전송버튼" onClick={handleSendMessage} /> : null}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatApp;
