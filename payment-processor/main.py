# payment-processor/main.py
import random
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="Payment Processor")

class PaymentRequest(BaseModel):
    amount: float

class PaymentResponse(BaseModel):
    status: str   # "approved" o "rejected"

@app.post("/process-payment", response_model=PaymentResponse)
async def process_payment(payment: PaymentRequest):
    if payment.amount <= 0:
        raise HTTPException(status_code=400, detail="El monto debe ser mayor a cero")

    # Simulación: 80% aprobado, 20% rechazado
    approved = random.random() < 0.8
    status = "approved" if approved else "rejected"

    return PaymentResponse(status=status)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)