import { useState, useRef } from 'react'
import { Upload, Loader2, FileSpreadsheet } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'
import { Milestone } from '@/lib/types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImport: (milestones: Milestone[]) => void
}

export function ScheduleImportDialog({ open, onOpenChange, onImport }: Props) {
  const [csvData, setCsvData] = useState('')
  const [preview, setPreview] = useState<{ dayOffset: number; label: string }[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const parseCSVText = (text: string) => {
    const lines = text.split(/\r?\n/)
    const parsed = lines
      .map((line) => {
        const parts = line.split(',')
        if (parts.length < 2) return null
        const day = parseInt(parts[0].replace(/['"]/g, '').trim(), 10)
        const label = parts.slice(1).join(',').replace(/['"]/g, '').trim()
        if (isNaN(day) || !label) return null
        return { dayOffset: day, label }
      })
      .filter(Boolean) as { dayOffset: number; label: string }[]

    if (parsed.length === 0) {
      toast.error('Nenhum dado válido encontrado. Verifique o formato.')
      return false
    }

    setPreview(parsed)
    toast.success('Pré-visualização gerada.')
    return true
  }

  const handleProcessManual = () => {
    parseCSVText(csvData)
  }

  const validateFile = (file: File) => {
    if (
      file.type !== 'text/csv' &&
      !file.name.toLowerCase().endsWith('.csv') &&
      file.type !== 'application/vnd.ms-excel'
    ) {
      toast.error('Por favor, selecione apenas arquivos no formato CSV')
      return false
    }
    return true
  }

  const processFile = (file: File) => {
    setIsProcessing(true)
    setProgress(0)

    const reader = new FileReader()

    reader.onload = (e) => {
      let currentProgress = 0
      const interval = setInterval(() => {
        currentProgress += 20
        setProgress(currentProgress)

        if (currentProgress >= 100) {
          clearInterval(interval)
          try {
            const text = e.target?.result as string
            parseCSVText(text)
          } catch (err) {
            toast.error('Erro ao processar os dados do arquivo.')
          } finally {
            setIsProcessing(false)
          }
        }
      }, 100)
    }

    reader.onerror = () => {
      toast.error('Erro ao ler o arquivo.')
      setIsProcessing(false)
    }

    reader.readAsText(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file && validateFile(file)) {
      processFile(file)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && validateFile(file)) {
      processFile(file)
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleConfirm = () => {
    const milestones: Milestone[] = preview.map((p) => ({
      id: Math.random().toString(36).substring(7),
      label: p.label,
      dayOffset: p.dayOffset,
    }))
    onImport(milestones)
    setCsvData('')
    setPreview([])
    onOpenChange(false)
    toast.success('Cronograma importado com sucesso!')
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          setCsvData('')
          setPreview([])
          setIsProcessing(false)
          setProgress(0)
        }
        onOpenChange(o)
      }}
    >
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" /> Importar Cronograma (CSV)
          </DialogTitle>
          <DialogDescription>
            Faça upload de um arquivo CSV ou cole os dados (Dia, Atividade) para gerar as atividades
            do estudo automaticamente.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {isProcessing ? (
            <div className="flex flex-col items-center justify-center p-12 space-y-4 border rounded-md bg-muted/10">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-sm font-medium text-muted-foreground">
                Processando arquivo CSV...
              </p>
              <Progress value={progress} className="w-full max-w-[250px] h-2" />
            </div>
          ) : preview.length > 0 ? (
            <div className="space-y-4">
              <div className="border rounded-md max-h-60 overflow-auto">
                <Table>
                  <TableHeader className="bg-muted/50 sticky top-0">
                    <TableRow>
                      <TableHead className="w-20">Dia</TableHead>
                      <TableHead>Atividade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {preview.map((p, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium text-primary">
                          D{p.dayOffset >= 0 ? `+${p.dayOffset}` : p.dayOffset}
                        </TableCell>
                        <TableCell>{p.label}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Button onClick={() => setPreview([])} variant="outline" className="w-full">
                Voltar e Selecionar Outro
              </Button>
            </div>
          ) : (
            <Tabs defaultValue="upload" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="upload">Upload de Arquivo</TabsTrigger>
                <TabsTrigger value="manual">Colar Texto</TabsTrigger>
              </TabsList>
              <TabsContent value="upload">
                <div
                  className={`border-2 border-dashed rounded-lg p-10 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                    isDragging
                      ? 'border-primary bg-primary/5'
                      : 'border-muted-foreground/25 bg-muted/10 hover:bg-muted/20'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <FileSpreadsheet className="h-10 w-10 text-muted-foreground mb-4" />
                  <p className="text-sm font-medium">Arraste e solte o arquivo CSV aqui</p>
                  <p className="text-xs text-muted-foreground mt-1 mb-4">
                    ou clique para procurar no dispositivo
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      fileInputRef.current?.click()
                    }}
                  >
                    Selecionar Arquivo
                  </Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept=".csv, text/csv, application/vnd.ms-excel"
                    onChange={handleFileSelect}
                  />
                </div>
              </TabsContent>
              <TabsContent value="manual" className="space-y-2">
                <Textarea
                  placeholder="-7,Aclimatação&#10;0,Primeira Dose&#10;14,Avaliação Final"
                  value={csvData}
                  onChange={(e) => setCsvData(e.target.value)}
                  className="h-40 font-mono text-sm resize-none"
                />
                <Button onClick={handleProcessManual} className="w-full" disabled={!csvData.trim()}>
                  Processar Texto
                </Button>
              </TabsContent>
            </Tabs>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleConfirm} disabled={preview.length === 0 || isProcessing}>
            Confirmar Importação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
