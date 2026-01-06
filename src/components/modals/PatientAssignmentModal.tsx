import { Modal } from "../ui/modal";
import { Table, TableBody, TableCell, TableRow, TableHeader } from "../ui/table";
import Button from "../ui/button/Button";
import Input from "../form/input/InputField";
import { useState } from "react";

interface PatientAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  pacientes: any[];
  onAssign: (id: number) => void;
}

export const PatientAssignmentModal: React.FC<PatientAssignmentModalProps> = ({
  isOpen,
  onClose,
  pacientes,
  onAssign,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredPacientes = pacientes.filter(
    (p) =>
      p.nombresApellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.cedula.includes(searchTerm)
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[700px] p-6">
      <h3 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
        Asignar Paciente
      </h3>
      
      <div className="mb-4">
        <Input
            placeholder="Buscar paciente por nombre o cédula..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="max-h-[400px] overflow-y-auto border rounded-lg dark:border-gray-700">
        <Table>
            <TableHeader>
                <TableRow>
                     <TableCell isHeader className="dark:text-gray-300">Nombre</TableCell>
                     <TableCell isHeader className="dark:text-gray-300">Cédula</TableCell>
                     <TableCell isHeader className="dark:text-gray-300">Acciones</TableCell>
                </TableRow>
            </TableHeader>
          <TableBody>
            {filteredPacientes.length > 0 ? (
              filteredPacientes.map((pac) => (
                <TableRow key={pac.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.05]">
                  <TableCell className="px-4 py-3 text-gray-700 dark:text-gray-200">
                    {pac.nombresApellidos}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-gray-700 dark:text-gray-200">
                    {pac.cedula}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right">
                    <Button size="sm" onClick={() => onAssign(pac.id)}>
                      Asignar
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-4 text-gray-500 dark:text-gray-400">
                  No se encontraron pacientes.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
      <div className="mt-6 flex justify-end">
        <Button variant="outline" onClick={onClose}>
            Cancelar
        </Button>
      </div>
    </Modal>
  );
};
