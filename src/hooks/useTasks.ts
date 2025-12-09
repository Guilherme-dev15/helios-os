/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Task } from '../types';

// Em um app real, isso pode vir de uma variável de ambiente
const APP_ID = 'default-app-id';

export function useTasks(userId: string | undefined, projectId: string | undefined) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Se não tiver usuário ou projeto selecionado, não faz nada
    if (!userId || !projectId) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      // 1. Criar a query simples (sem 'where' complexo para evitar erro de índice)
      const tasksQuery = query(
        collection(db, 'artifacts', APP_ID, 'users', userId, 'helios_tasks')
      );

      // 2. Iniciar o listener (onSnapshot)
      const unsubscribe = onSnapshot(tasksQuery, (snapshot) => {
        const allTasks = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Task[];

        // 3. Filtrar e Ordenar via Javascript
        const filteredTasks = allTasks
          .filter((t) => t.projectId === projectId) // Pega só deste projeto
          .sort((a, b) => {
            // Ordena por data (mais recente primeiro)
            const dateA = a.createdAt?.seconds || 0;
            const dateB = b.createdAt?.seconds || 0;
            return dateB - dateA;
          });

        setTasks(filteredTasks);
        setLoading(false);
      }, (error) => {
        console.error("Erro ao buscar tarefas:", error);
        setLoading(false);
      });

      // 4. Função de limpeza (roda quando o componente desmonta ou IDs mudam)
      return () => unsubscribe();
      
    } catch (error) {
      console.error("Erro no setup do hook:", error);
      setLoading(false);
    }
  }, [userId, projectId]); // Re-executa se o usuário ou projeto mudar

  return { tasks, loading };
}