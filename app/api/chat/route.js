export async function POST(req) {
  const { messages } = await req.json();

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: messages,
      }),
    });

    const data = await response.json();
    const reply = data.choices[0]?.message?.content || "Maaf, saya tidak mengerti.";

    return Response.json({ reply });
  } catch (error) {
    console.error("OpenAI API error:", error);
    return Response.json({ reply: "Terjadi kesalahan saat memproses permintaan." });
  }
}
