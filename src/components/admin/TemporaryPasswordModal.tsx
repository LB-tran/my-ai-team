import { useId, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Alert, Button, FormField, Input, Modal } from '@/components/ui';

type Props = {
  /** Tên đăng nhập của tài khoản. */
  username: string;
  /** Mật khẩu tạm — chỉ giữ trong state của trang gọi và xóa khi đóng. */
  password: string;
  /** Ngữ cảnh: tài khoản vừa tạo hay vừa đặt lại mật khẩu. */
  mode: 'created' | 'reset';
  onClose: () => void;
};

/**
 * Hiện mật khẩu tạm đúng MỘT lần. Không ghi vào console/toast; đóng Modal thì trang gọi xóa khỏi state.
 */
export function TemporaryPasswordModal({ username, password, mode, onClose }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle');

  async function copy() {
    const input = inputRef.current;
    input?.select();
    try {
      await navigator.clipboard.writeText(password);
      setCopyState('copied');
    } catch {
      // Trình duyệt chặn Clipboard API: để nguyên vùng chọn cho người dùng tự sao chép (Ctrl+C).
      setCopyState('manual');
    }
  }

  return (
    <Modal
      open
      size="md"
      title={mode === 'created' ? 'Đã tạo tài khoản' : 'Đã đặt lại mật khẩu'}
      description={`Tài khoản: ${username}`}
      onClose={onClose}
      footer={<Button onClick={onClose}>Đóng</Button>}
    >
      <div className="flex flex-col gap-4">
        <Alert tone="warning" title="Chỉ hiển thị một lần">
          Mật khẩu tạm này chỉ hiển thị một lần duy nhất. Hãy chuyển cho người dùng qua kênh an toàn. Người dùng phải đổi mật
          khẩu khi đăng nhập lần đầu.
        </Alert>
        <FormField label="Mật khẩu tạm" htmlFor={inputId}>
          <Input
            ref={inputRef}
            readOnly
            value={password}
            autoComplete="off"
            spellCheck={false}
            className="font-mono"
            onFocus={(event) => event.currentTarget.select()}
          />
        </FormField>
        <div>
          <Button
            variant="outline"
            onClick={() => void copy()}
            leftIcon={copyState === 'copied' ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          >
            {copyState === 'copied' ? 'Đã sao chép' : 'Sao chép mật khẩu'}
          </Button>
        </div>
        <p role="status" className="min-h-5 text-sm text-neutral-700">
          {copyState === 'manual' && 'Không tự sao chép được. Mật khẩu đã được chọn sẵn, hãy nhấn Ctrl+C để sao chép.'}
        </p>
      </div>
    </Modal>
  );
}
