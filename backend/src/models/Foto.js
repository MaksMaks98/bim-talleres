import mongoose from 'mongoose';

// Las fotos van en su propia colección para que las listas de talleres sigan livianas.
const fotoSchema = new mongoose.Schema({
  taller: { type: mongoose.Schema.Types.ObjectId, ref: 'Taller', required: true, index: true },
  tipo: { type: String, enum: ['image/jpeg', 'image/png'], required: true },
  datos: { type: Buffer, required: true },
});

export default mongoose.model('Foto', fotoSchema);
