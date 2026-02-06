'use client';

import { useState } from 'react';
import { useAIStore, AI_PROVIDERS } from '@/lib/stores/ai-store';
import { aiService } from '@/lib/services/ai';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, Trash2, AlertCircle, Settings } from 'lucide-react';
import type { AIConfig, AIProvider } from '@/types/ai';
import { cn } from '@/lib/utils';

export function AISettingsPanel() {
  const {
    settings,
    addConfig,
    updateConfig,
    deleteConfig,
    setDefaultConfig,
    setEnabled,
    setAnalysisInterval,
    setAutoMatchThreshold,
  } = useAIStore();

  const [isAdding, setIsAdding] = useState(false);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { success: boolean; message: string }>>({});

  const handleTest = async (config: AIConfig) => {
    setTestingId(config.id);
    const result = await aiService.testConnection(config);
    setTestResults({
      ...testResults,
      [config.id]: {
        success: result.success,
        message: result.success ? '连接成功' : result.error || '连接失败',
      },
    });
    setTestingId(null);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 rounded-lg bg-violet-100">
          <Settings className="h-5 w-5 text-violet-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">AI 分析设置</h2>
          <p className="text-sm text-slate-500">配置 AI 模型，启用智能访谈分析功能</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* 总开关 */}
        <Card className="shadow-sm border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">启用 AI 分析</h4>
                <p className="text-sm text-slate-500">开启后，AI 会自动分析对话内容</p>
              </div>
              <Switch checked={settings.enabled} onCheckedChange={setEnabled} />
            </div>
          </CardContent>
        </Card>

        {settings.enabled && (
          <>
            {/* 分析间隔 */}
            <Card className="shadow-sm border-slate-200">
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between">
                  <Label>分析间隔</Label>
                  <span className="text-sm text-slate-500">{settings.analysisInterval} 秒</span>
                </div>
                <Slider
                  value={[settings.analysisInterval]}
                  onValueChange={(v) => setAnalysisInterval(v[0])}
                  min={3}
                  max={30}
                  step={1}
                />
                <p className="text-xs text-slate-400">
                  停止说话后多久触发 AI 分析（太短可能频繁调用，太长可能延迟）
                </p>
              </CardContent>
            </Card>

            {/* 自动匹配阈值 */}
            <Card className="shadow-sm border-slate-200">
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between">
                  <Label>自动匹配阈值</Label>
                  <span className="text-sm text-slate-500">{Math.round(settings.autoMatchThreshold * 100)}%</span>
                </div>
                <Slider
                  value={[settings.autoMatchThreshold * 100]}
                  onValueChange={(v) => setAutoMatchThreshold(v[0] / 100)}
                  min={50}
                  max={95}
                  step={5}
                />
                <p className="text-xs text-slate-400">置信度高于此值时自动标记问题为已回答</p>
              </CardContent>
            </Card>

            <Separator />

            {/* 模型配置列表 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">模型配置</h4>
                <Button size="sm" onClick={() => setIsAdding(true)} disabled={isAdding}>
                  <Plus className="h-4 w-4 mr-1" />
                  添加
                </Button>
              </div>

              {settings.configs.length === 0 && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>请先添加一个 AI 模型配置</AlertDescription>
                </Alert>
              )}

              {settings.configs.map((config) => (
                <ConfigCard
                  key={config.id}
                  config={config}
                  isDefault={config.id === settings.defaultConfigId}
                  testResult={testResults[config.id]}
                  isTesting={testingId === config.id}
                  onSetDefault={() => setDefaultConfig(config.id)}
                  onTest={() => handleTest(config)}
                  onDelete={() => deleteConfig(config.id)}
                  onUpdate={(updates) => updateConfig(config.id, updates)}
                />
              ))}

              {isAdding && (
                <AddConfigForm
                  onCancel={() => setIsAdding(false)}
                  onAdd={(config) => {
                    addConfig(config);
                    setIsAdding(false);
                  }}
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// 单个配置卡片
interface ConfigCardProps {
  config: AIConfig;
  isDefault: boolean;
  testResult?: { success: boolean; message: string };
  isTesting: boolean;
  onSetDefault: () => void;
  onTest: () => void;
  onDelete: () => void;
  onUpdate: (updates: Partial<AIConfig>) => void;
}

function ConfigCard({
  config,
  isDefault,
  testResult,
  isTesting,
  onSetDefault,
  onTest,
  onDelete,
  onUpdate,
}: ConfigCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const provider = AI_PROVIDERS.find((p) => p.id === config.provider);

  if (isEditing) {
    return (
      <Card className="border-violet-200">
        <CardContent className="p-4">
          <ConfigForm
            initialValues={config}
            onSubmit={(values) => {
              onUpdate(values);
              setIsEditing(false);
            }}
            onCancel={() => setIsEditing(false)}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn(isDefault && 'border-violet-300 bg-violet-50/30')}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-lg">{provider?.icon}</span>
              <span className="font-medium">{config.name}</span>
              {isDefault && <Badge variant="default" className="bg-violet-600">默认</Badge>}
            </div>
            <p className="text-sm text-slate-500">
              {provider?.name} · {config.model}
            </p>
            {testResult && (
              <p className={cn('text-xs', testResult.success ? 'text-green-600' : 'text-red-600')}>
                {testResult.success ? '✓ ' : '✗ '}
                {testResult.message}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1">
            {!isDefault && (
              <Button variant="ghost" size="sm" onClick={onSetDefault}>
                设为默认
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={onTest} disabled={isTesting}>
              {isTesting ? '测试中...' : '测试'}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
              编辑
            </Button>
            {!isDefault && (
              <Button variant="ghost" size="icon" onClick={onDelete}>
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// 添加配置表单
interface AddConfigFormProps {
  onCancel: () => void;
  onAdd: (config: Omit<AIConfig, 'id'>) => void;
}

function AddConfigForm({ onCancel, onAdd }: AddConfigFormProps) {
  return (
    <Card className="border-violet-200">
      <CardContent className="p-4">
        <ConfigForm onSubmit={onAdd} onCancel={onCancel} />
      </CardContent>
    </Card>
  );
}

// 配置表单
interface ConfigFormProps {
  initialValues?: Partial<AIConfig>;
  onSubmit: (values: Omit<AIConfig, 'id'>) => void;
  onCancel: () => void;
}

function ConfigForm({ initialValues, onSubmit, onCancel }: ConfigFormProps) {
  const [provider, setProvider] = useState<AIProvider>(initialValues?.provider || 'gemini');
  const [name, setName] = useState(initialValues?.name || '');
  const [apiKey, setApiKey] = useState(initialValues?.apiKey || '');
  const [baseUrl, setBaseUrl] = useState(initialValues?.baseUrl || '');
  const [model, setModel] = useState(initialValues?.model || '');
  const [temperature, setTemperature] = useState(initialValues?.temperature ?? 0.7);
  const [maxTokens, setMaxTokens] = useState(initialValues?.maxTokens ?? 2000);

  const providerInfo = AI_PROVIDERS.find((p) => p.id === provider);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      provider,
      name: name || `${providerInfo?.name} 配置`,
      apiKey,
      baseUrl: providerInfo?.requiresBaseUrl
        ? baseUrl || providerInfo?.defaultBaseUrl
        : undefined,
      model: model || providerInfo?.models[0] || '',
      temperature,
      maxTokens,
      isDefault: false,
      enabled: true,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>模型提供商</Label>
        <Select
          value={provider}
          onValueChange={(v) => {
            setProvider(v as AIProvider);
            const p = AI_PROVIDERS.find((x) => x.id === v);
            if (p) {
              setModel(p.models[0]);
              if (p.requiresBaseUrl) {
                setBaseUrl(p.defaultBaseUrl || '');
              }
            }
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {AI_PROVIDERS.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                <span className="mr-2">{p.icon}</span>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-slate-500">{providerInfo?.description}</p>
      </div>

      <div className="space-y-2">
        <Label>配置名称</Label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={`${providerInfo?.name} 配置`}
        />
      </div>

      <div className="space-y-2">
        <Label>API Key</Label>
        <Input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="输入你的 API Key"
          required
        />
        <p className="text-xs text-slate-500">API Key 仅存储在本地，不会上传到任何服务器</p>
      </div>

      {providerInfo?.requiresBaseUrl && (
        <div className="space-y-2">
          <Label>Base URL</Label>
          <Input
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder={providerInfo?.defaultBaseUrl}
          />
        </div>
      )}

      <div className="space-y-2">
        <Label>模型</Label>
        <Select value={model} onValueChange={setModel}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {providerInfo?.models.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>温度 ({temperature})</Label>
          <Slider
            value={[temperature]}
            onValueChange={(v) => setTemperature(v[0])}
            min={0}
            max={1}
            step={0.1}
          />
        </div>
        <div className="space-y-2">
          <Label>最大 Token</Label>
          <Input
            type="number"
            value={maxTokens}
            onChange={(e) => setMaxTokens(Number(e.target.value))}
            min={100}
            max={8000}
            step={100}
          />
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="submit" className="flex-1">
          {initialValues ? '保存' : '添加'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          取消
        </Button>
      </div>
    </form>
  );
}
