'use client'; // Menandakan ini adalah komponen Client Component (Next.js 13+)

import { useState } from "react"; // Import React Hook untuk state lokal
import { Bot, User } from "lucide-react"; // Import ikon dari lucide-react
import { useRouter } from "next/router"; // Import useRouter untuk navigasi


// Komponen utama untuk halaman Chat, export adalah suatu hal yang wajib bila ingin mengimport komponen ini di file lain
export default function ChatPage() {
    // State untuk menyimpan semua pesan
    const [messages, setMessages] = useState([]);
    // State untuk menyimpan isi input user
    const [input, setInput] = useState("");
    // untuk navigasi ke halaman pengaturan knowledge
    const router = useRouter();


    
    // Fungsi yang dipanggil saat user mengirim pesan
    const handleSend = async () => {
        if (!input.trim()) return;

        const newMessages = [...messages, { role: "user", content: input }];
        setMessages(newMessages);
        setInput("");

        try {
            const res = await fetch("http://localhost:8001/ask", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ question: input }),
            });

            const data = await res.json();

            setMessages([...newMessages, { role: "assistant", content: data.answer }]);
        } catch (err) {
            console.error("Gagal menghubungi server:", err);
            setMessages([
                ...newMessages,
                { role: "assistant", content: "❌ Gagal menghubungi server backend." },
            ]);
        }
    };


    return (
        // Kontainer utama: kolom vertikal, tinggi layar penuh
        <main className="flex flex-col h-screen bg-gray-100">
            {/* HEADER BIRU */}
            <header className="flex items-center gap-4 p-4 bg-blue-400 text-white shadow">
                <img
                    src="/logo.png"
                    alt="Logo"
                    className="w-10 h-10 rounded-full shadow bg-blue-400"
                />
                <h1 className="text-3xl font-bold">AiCI Chatbot</h1>
                <button
                    className="ml-auto bg-white text-blue-600 border border-white px-3 py-1 rounded hover:bg-blue-100"
                    onClick={() => router.push("/manage-knowledge")}
                >
                    Atur Knowledge
                </button>

            </header>

            {/* KONTEN CHAT */}
            <div className="flex flex-col flex-1 p-4 overflow-hidden">
                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                    {messages.map((msg, idx) => (
                        <div
                            key={idx}
                            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                            <div className="flex items-start gap-2 max-w-[80%]">
                                {msg.role === "assistant" && (
                                    <div className="w-6 h-6 flex-shrink-0 mt-1">
                                        <Bot className="w-6 h-6 text-gray-500 mt-1" />
                                    </div>
                                )}
                                <div
                                    className={`p-3 rounded-lg ${msg.role === "user"
                                            ? "bg-blue-500 text-white"
                                            : "bg-white text-gray-800"
                                        }`}
                                >
                                    {msg.content}
                                </div>
                                {msg.role === "user" && (
                                    <div className="w-6 h-6 flex-shrink-0 mt-1">
                                        <User className="w-6 h-6 text-blue-500 mt-1" />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Input Form */}
                <div className="flex">
                    <input
                        type="text"
                        className="flex-1 border rounded-lg p-2 mr-2"
                        placeholder="Tulis pesan..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    />
                    <button
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                        onClick={handleSend}
                    >
                        Kirim
                    </button>
                    
                </div>
            </div>
        </main>

    )
}
