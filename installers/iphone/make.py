"""아이폰 홈 화면 아이콘(웹 클립) 프로파일을 만든다: python3 make.py 출력파일"""
import plistlib, pathlib, sys
icon = (pathlib.Path(__file__).parents[2] / 'icons/apple-180.png').read_bytes()
clip = dict(PayloadType='com.apple.webClip.managed', PayloadVersion=1, PayloadIdentifier='io.github.youngseonekaji.axterms.clip',
            PayloadUUID='6B0A4C0E-6C5E-4E0D-9B53-2F0A6D7E1C11', PayloadDisplayName='AX 용어집', Label='AX 용어집',
            URL='https://youngseo-nekaji.github.io/ax-terms/', Icon=icon, IsRemovable=True, FullScreen=True, Precomposed=True)
top = dict(PayloadType='Configuration', PayloadVersion=1, PayloadIdentifier='io.github.youngseonekaji.axterms',
           PayloadUUID='C2D3F0B7-3E0B-4B7C-8A53-7C0C8C1F5A22', PayloadDisplayName='AX 용어집',
           PayloadDescription='홈 화면에 AX 용어집 아이콘을 추가합니다. 다른 기기 설정은 바꾸지 않습니다.',
           PayloadRemovalDisallowed=False, PayloadContent=[clip])
pathlib.Path(sys.argv[1]).write_bytes(plistlib.dumps(top))
